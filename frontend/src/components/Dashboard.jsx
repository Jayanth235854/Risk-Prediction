import { useState, useEffect } from 'react';
import axios from 'axios';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const Dashboard = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ total: 0, highRisk: 0, mediumRisk: 0, lowRisk: 0 });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const response = await axios.get(`  ${import.meta.env.VITE_API_URL}/api/students`);
            setStudents(response.data);
            calculateStats(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching data:", error);
            setLoading(false);
        }
    };

    const calculateStats = (data) => {
        let high = 0, medium = 0, low = 0;
        data.forEach(s => {
            if (s.riskLevel === 'SEVERE' || s.riskLevel === 'HIGH') high++;
            else if (s.riskLevel === 'MEDIUM') medium++;
            else low++;
        });
        setStats({ total: data.length, highRisk: high, mediumRisk: medium, lowRisk: low });
    };

    const chartData = {
        labels: ['High Risk', 'Medium Risk', 'Low Risk'],
        datasets: [
            {
                data: [stats.highRisk, stats.mediumRisk, stats.lowRisk],
                backgroundColor: [
                    'rgba(239, 68, 68, 0.8)', // Red
                    'rgba(245, 158, 11, 0.8)', // Amber
                    'rgba(34, 197, 94, 0.8)', // Green
                ],
                borderColor: [
                    'rgba(239, 68, 68, 1)',
                    'rgba(245, 158, 11, 1)',
                    'rgba(34, 197, 94, 1)',
                ],
                borderWidth: 1,
            },
        ],
    };

    if (loading) return <div className="p-10 text-center">Loading AI Analytics...</div>;

    return (
        <div className="space-y-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 truncate">Total Students Tracked</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900">{stats.total}</dd>
                    </div>
                </div>
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 truncate">Students At High Risk</dt>
                        <dd className="mt-1 text-3xl font-semibold text-red-600">{stats.highRisk}</dd>
                    </div>
                </div>
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6 flex justify-center h-32">
                        <Doughnut data={chartData} options={{ maintainAspectRatio: false }} />
                    </div>
                </div>
            </div>

            {/* Main Table */}
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
                    <div>
                        <h3 className="text-lg leading-6 font-medium text-gray-900">Student Risk Analysis</h3>
                        <p className="mt-1 max-w-2xl text-sm text-gray-500">AI-generated dropout probability based on attendance and grades.</p>
                    </div>
                    <button
                        onClick={() => axios.post(`${import.meta.env.VITE_API_URL}/api/students/analyze`).then(fetchData)}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        Re-Run Analysis
                    </button>
                </div>
                <div className="border-t border-gray-200">
                    <ul className="divide-y divide-gray-200">
                        {students.map((student) => (
                            <li key={student.id} className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                                <div className="flex items-center justify-between">
                                    <div className="flex flex-col">
                                        <p className="text-sm font-medium text-indigo-600 truncate">{student.name}</p>
                                        <p className="text-sm text-gray-500">{student.gradeLevel} • Age {student.age}</p>
                                    </div>
                                    <div className="flex flex-col items-end">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${student.riskLevel === 'SEVERE' ? 'bg-red-100 text-red-800' :
                                                student.riskLevel === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                                                    student.riskLevel === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                                                        'bg-green-100 text-green-800'}`}>
                                            {student.riskLevel} RISK
                                        </span>
                                        <p className="mt-1 text-xs text-gray-500">Score: {student.dropoutRiskScore.toFixed(1)}%</p>
                                    </div>
                                </div>
                                <div className="mt-2 text-sm text-gray-500 sm:flex sm:justify-between">
                                    <div className="sm:flex">
                                        <p className="flex items-center mr-6">
                                            Attendance: <span className={`ml-1 font-bold ${student.attendancePercentage < 75 ? 'text-red-500' : 'text-gray-700'}`}>{student.attendancePercentage}%</span>
                                        </p>
                                        <p className="flex items-center">
                                            Avg Grade: <span className="ml-1 font-bold">{student.averageGrade}%</span>
                                        </p>
                                    </div>
                                    <div className="mt-2 flex items-center text-xs sm:mt-0">
                                        Behavioral Incidents: {student.behavioralIncidents}
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
