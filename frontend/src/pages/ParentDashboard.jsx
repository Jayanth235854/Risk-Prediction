import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const ParentDashboard = () => {
    const { token, logout } = useAuth();
    const navigate = useNavigate();
    const [student, setStudent] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');

    const handleLogout = () => {
        logout();
        navigate('/', { replace: true });
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Child Data for the logged-in Parent
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/parent/my-child-data`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setStudent(res.data);
            } catch (err) {
                console.error("Error fetching child data:", err);
                if (err.response && err.response.status === 404) {
                    alert("No child record linked. Please contact staff.");
                }
            }
        };
        fetchData();
    }, [token]);

    if (!student) return <div className="p-10 text-center">Loading child's profile...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-12">
            <header className="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Parent Portal</h1>
                    <p className="text-gray-500">Viewing Student: <span className="font-semibold text-blue-600">{student.name}</span> (Roll: {student.rollNumber})</p>
                </div>
                <button onClick={handleLogout} className="px-5 py-2 bg-red-50 text-red-600 font-semibold rounded-lg hover:bg-red-100 transition">
                    Logout
                </button>
            </header>

            {/* Navigation Tabs */}
            <div className="flex space-x-4 mb-8 border-b border-gray-200">
                {['overview', 'academic', 'behavior', 'ai-insights', 'financial-support'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`pb-3 px-4 font-medium capitalize transition-colors ${activeTab === tab
                            ? 'text-blue-600 border-b-2 border-blue-600'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        {tab.replace('-', ' ')}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div className="transition-all duration-300">

                {/* OVERVIEW TAB */}
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-500 hover:shadow-xl transition-shadow">
                            <h3 className="text-lg font-semibold text-gray-700">Attendance</h3>
                            <div className="flex items-baseline gap-2 mt-2">
                                <p className="text-4xl font-bold text-blue-600">{student.attendancePct}%</p>
                                <span className="text-sm text-gray-400">Total</span>
                            </div>
                            <div className="mt-3 grid grid-cols-2 gap-2 text-sm border-t pt-2">
                                <div>
                                    <span className="text-gray-500 block">Absences</span>
                                    <span className="font-bold text-gray-800">{student.numberOfAbsences || 0}</span>
                                </div>
                                <div>
                                    <span className="text-gray-500 block">Late</span>
                                    <span className="font-bold text-gray-800">{student.lateArrivals || 0}</span>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-green-500 hover:shadow-xl transition-shadow">
                            <h3 className="text-lg font-semibold text-gray-700">Academic Standing</h3>
                            <p className="text-4xl font-bold text-green-600 mt-2">
                                {student.averageScore ? Number(student.averageScore).toFixed(2) : 'N/A'}
                            </p>
                            <p className="text-sm text-gray-500 mt-1">Average Score</p>
                            <div className="mt-2 text-xs font-semibold bg-green-50 text-green-700 px-2 py-1 rounded inline-block">
                                Trend: {student.gradeTrend || 'Stable'}
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-purple-500 hover:shadow-xl transition-shadow">
                            <h3 className="text-lg font-semibold text-gray-700">Profile Status</h3>
                            <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-bold ${student.riskCategory === 'High' ? 'bg-red-100 text-red-700' :
                                student.riskCategory === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                                }`}>
                                {student.riskCategory} Risk
                            </span>
                            <p className="text-sm text-gray-500 mt-2">AI Assessment</p>
                        </div>
                    </div>
                )}

                {/* ACADEMIC TAB */}
                {activeTab === 'academic' && (
                    <div className="bg-white p-8 rounded-2xl shadow-sm">
                        <h2 className="text-2xl font-bold mb-6 text-gray-800">Academic Performance</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <h4 className="font-semibold text-gray-600 mb-4">Subject Grades</h4>

                                <ul className="space-y-3">
                                    {student.subjectGrades && student.subjectGrades.map((sg, idx) => (
                                        <li key={idx} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                                            <span className="font-medium text-gray-700">{sg.subjectName}</span>
                                            <div className="flex items-center gap-3">
                                                <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                                                    <div className="bg-blue-500 h-full" style={{ width: `${sg.score}%` }}></div>
                                                </div>
                                                <span className="font-bold text-gray-900 w-12 text-right">{sg.score}</span>
                                            </div>
                                        </li>
                                    ))}
                                    {(!student.subjectGrades || student.subjectGrades.length === 0) && (
                                        <p className="text-gray-400 italic">No detailed grades recorded yet.</p>
                                    )}
                                </ul>

                                {/* Grade Distribution Pie Chart */}
                                <div className="mt-6 bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-center">
                                    <div className="w-64 h-64">
                                        <Pie
                                            data={{
                                                labels: student.subjectGrades ? student.subjectGrades.map(sg => sg.subjectName) : [],
                                                datasets: [
                                                    {
                                                        data: student.subjectGrades ? student.subjectGrades.map(sg => sg.score) : [],
                                                        backgroundColor: [
                                                            'rgba(59, 130, 246, 0.8)', // Blue
                                                            'rgba(16, 185, 129, 0.8)', // Green
                                                            'rgba(249, 115, 22, 0.8)', // Orange
                                                            'rgba(139, 92, 246, 0.8)', // Purple
                                                            'rgba(236, 72, 153, 0.8)', // Pink
                                                            'rgba(14, 165, 233, 0.8)', // Sky
                                                        ],
                                                        borderColor: [
                                                            'rgba(59, 130, 246, 1)',
                                                            'rgba(16, 185, 129, 1)',
                                                            'rgba(249, 115, 22, 1)',
                                                            'rgba(139, 92, 246, 1)',
                                                            'rgba(236, 72, 153, 1)',
                                                            'rgba(14, 165, 233, 1)',
                                                        ],
                                                        borderWidth: 1,
                                                    },
                                                ],
                                            }}
                                            options={{
                                                responsive: true,
                                                maintainAspectRatio: true,
                                                plugins: {
                                                    legend: {
                                                        position: 'bottom',
                                                        labels: {
                                                            boxWidth: 12,
                                                            padding: 15,
                                                            font: { size: 10 }
                                                        }
                                                    },
                                                    tooltip: {
                                                        callbacks: {
                                                            label: function (context) {
                                                                return `${context.label}: ${context.raw}%`;
                                                            }
                                                        }
                                                    }
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h4 className="font-semibold text-gray-600 mb-4">Performance Metrics</h4>
                                <div className="space-y-6">
                                    <div>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-gray-500">Homework Completion</span>
                                            <span className="font-bold">{student.homeworkCompletionRate}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                                            <div className="bg-indigo-600 h-2.5 rounded-full" style={{ width: `${student.homeworkCompletionRate}%` }}></div>
                                        </div>
                                    </div>
                                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                                        <p className="text-sm text-blue-800 font-medium">Grade Trend Analysis</p>
                                        <p className="text-2xl font-bold text-blue-900 mt-1">{student.gradeTrend || 'Stable'}</p>
                                        <p className="text-xs text-blue-600 mt-1">Based on recent test scores</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* BEHAVIOR TAB */}
                {activeTab === 'behavior' && (
                    <div className="bg-white p-8 rounded-2xl shadow-sm">
                        <h2 className="text-2xl font-bold mb-6 text-gray-800">Behavioral Report</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="p-5 border border-gray-200 rounded-xl text-center hover:bg-gray-50 transition">
                                <h3 className="text-gray-500 text-sm uppercase tracking-wider mb-2">Class Participation</h3>
                                <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
                                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                                        <path className="text-gray-200" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                        <path className="text-teal-500" strokeDasharray={`${((student.participationClassActivities || 5) / 10) * 100}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                    </svg>
                                    <div className="absolute text-2xl font-bold text-gray-800">{student.participationClassActivities || 0}/10</div>
                                </div>
                            </div>
                            <div className="p-5 border border-gray-200 rounded-xl text-center hover:bg-gray-50 transition">
                                <h3 className="text-gray-500 text-sm uppercase tracking-wider">Disciplinary Incidents</h3>
                                <p className={`text-4xl font-bold mt-4 ${student.disciplinaryIncidents > 0 ? 'text-red-500' : 'text-green-500'}`}>
                                    {student.disciplinaryIncidents}
                                </p>
                                <p className="text-xs text-gray-400 mt-2">This Term</p>
                            </div>
                            <div className="p-5 border border-gray-200 rounded-xl text-center hover:bg-gray-50 transition">
                                <h3 className="text-gray-500 text-sm uppercase tracking-wider">Extra Curriculars</h3>
                                <p className="text-4xl font-bold text-indigo-500 mt-4">{student.extraCurricularInvolvement || 0}</p>
                                <p className="text-xs text-gray-400 mt-2">Activities Active</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* AI INSIGHTS TAB */}
                {activeTab === 'ai-insights' && (
                    <div className="space-y-6">
                        <div className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white p-8 rounded-2xl shadow-lg">
                            <h2 className="text-2xl font-bold mb-2">AI-Powered Parent Insights</h2>
                            <p className="opacity-90">Deep analysis of your child's progress and actionable recommendations.</p>
                        </div>

                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Key Insights</h3>
                            <div className="prose max-w-none text-gray-600">
                                {student.aiRecommendations ? (
                                    (() => {
                                        try {
                                            const insights = JSON.parse(student.aiRecommendations);
                                            if (Array.isArray(insights)) {
                                                return (
                                                    <ul className="space-y-4">
                                                        {insights.map((insight, idx) => (
                                                            <li key={idx} className="bg-purple-50 p-4 rounded-lg border-l-4 border-purple-500">
                                                                <div className="font-bold text-purple-800">{insight.category || 'Insight'}</div>
                                                                <div className="text-gray-800 mt-1">{insight.details}</div>
                                                                <div className="text-sm text-gray-600 mt-2 font-medium">Suggestion: {insight.action}</div>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                );
                                            }
                                            return <div className="whitespace-pre-wrap">{student.aiRecommendations}</div>;
                                        } catch (e) {
                                            return <div className="whitespace-pre-wrap">{student.aiRecommendations}</div>;
                                        }
                                    })()
                                ) : (
                                    <p className="italic text-gray-400">No specific recommendations generated yet.</p>
                                )}
                            </div>

                            <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between">
                                <div>
                                    <p className="text-xs text-uppercase text-gray-400 font-bold tracking-wider">RISK ASSESMENT</p>
                                    <p className="text-2xl font-bold text-gray-800">
                                        {student.riskScore !== undefined && student.riskScore !== null
                                            ? Math.min(student.riskScore, 100).toFixed(1)
                                            : '0.0'}%
                                    </p>
                                </div>
                                {student.isDropoutRisk && (
                                    <div className="bg-red-50 text-red-700 px-4 py-2 rounded-lg text-sm font-bold border border-red-100">
                                        Risk Alert: Attention Needed
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* FINANCIAL SUPPORT TAB */}
                {activeTab === 'financial-support' && (
                    <div className="space-y-6">
                        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-8 rounded-2xl shadow-lg">
                            <h2 className="text-2xl font-bold mb-2">Financial Support & Scholarships</h2>
                            <p className="opacity-90">Guidance and resources to support your child's education.</p>
                        </div>

                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                            {student.financialIssues ? (
                                <>
                                    <div className="mb-8 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-r-lg">
                                        <h3 className="text-lg font-bold text-yellow-800">Financial Support Needed</h3>
                                        <p className="text-yellow-700 mt-1">Based on the student's background profile, we have identified formatted financial aid opportunities.</p>
                                    </div>

                                    <h3 className="text-xl font-bold text-gray-800 mb-4">Recommended Scholarships (via Buddy4Study Analysis)</h3>
                                    <div className="grid gap-6 md:grid-cols-2">

                                        {/* Vidyadhan Scholarship: Income < 2L & Score > 90% */}
                                        {student.familyIncome <= 200000 && student.averageScore >= 90 && (
                                            <div className="border border-purple-200 rounded-xl p-6 hover:shadow-lg transition bg-purple-50">
                                                <h4 className="font-bold text-purple-800 text-lg">Vidyadhan Scholarship</h4>
                                                <p className="text-sm text-purple-600 mt-1 uppercase tracking-wide font-semibold">Premium Opportunity</p>
                                                <p className="text-gray-600 mt-3 text-sm">For meritorious students from economically challenged families (Income &lt; ₹2L).</p>
                                                <div className="mt-4">
                                                    <a href="https://www.buddy4study.com/scholarship/vidyadhan-scholarship-program" target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-purple-600 text-white text-sm font-semibold rounded-lg hover:bg-purple-700 transition inline-block">Apply on Buddy4Study</a>
                                                </div>
                                            </div>
                                        )}

                                        {/* Tata Capital Pankh: Income < 2.5L & Score > 60% */}
                                        {student.familyIncome <= 250000 && student.averageScore >= 60 && (
                                            <div className="border border-green-200 rounded-xl p-6 hover:shadow-lg transition bg-green-50">
                                                <h4 className="font-bold text-green-800 text-lg">Tata Capital Pankh Scholarship</h4>
                                                <p className="text-sm text-green-600 mt-1 uppercase tracking-wide font-semibold">High Probability</p>
                                                <p className="text-gray-600 mt-3 text-sm">Financial support for students with Income &lt; ₹2.5L and good academic record.</p>
                                                <div className="mt-4">
                                                    <a href="https://www.buddy4study.com/scholarship/tata-capital-pankh-scholarship-program" target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 transition inline-block">Apply Now</a>
                                                </div>
                                            </div>
                                        )}

                                        {/* Colgate Keep India Smiling: Income < 5L & Score > 60% */}
                                        {student.familyIncome <= 500000 && student.averageScore >= 60 && (
                                            <div className="border border-red-200 rounded-xl p-6 hover:shadow-lg transition bg-red-50">
                                                <h4 className="font-bold text-red-800 text-lg">Keep India Smiling (Colgate)</h4>
                                                <p className="text-sm text-red-600 mt-1 uppercase tracking-wide font-semibold">Foundation Grant</p>
                                                <p className="text-gray-600 mt-3 text-sm">Mentorship and financial aid for students with Income &lt; ₹5L.</p>
                                                <div className="mt-4">
                                                    <a href="https://www.buddy4study.com/scholarship/keep-india-smiling-foundational-scholarship-programme" target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 transition inline-block">View Details</a>
                                                </div>
                                            </div>
                                        )}

                                        {/* HDFC Badhte Kadam: Income < 6L & Score > 60% */}
                                        {student.familyIncome <= 600000 && student.averageScore >= 60 && (
                                            <div className="border border-blue-200 rounded-xl p-6 hover:shadow-lg transition bg-blue-50">
                                                <h4 className="font-bold text-blue-800 text-lg">HDFC Badhte Kadam</h4>
                                                <p className="text-sm text-blue-600 mt-1 uppercase tracking-wide font-semibold">Wide Eligibility</p>
                                                <p className="text-gray-600 mt-3 text-sm">Comprehensive support for students with family income upto ₹6L.</p>
                                                <div className="mt-4">
                                                    <a href="https://www.buddy4study.com/scholarship/hdfc-bank-parivartan-ecss-programme" target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition inline-block">Check Eligibility</a>
                                                </div>
                                            </div>
                                        )}

                                        {/* Fallback SmartEdu Aid */}
                                        {student.familyIncome <= 300000 && (
                                            <div className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition bg-gray-50">
                                                <h4 className="font-bold text-gray-800 text-lg">Smart Education Financial Aid</h4>
                                                <p className="text-sm text-gray-500 mt-1 uppercase tracking-wide font-semibold">Internal Support</p>
                                                <p className="text-gray-600 mt-3 text-sm">Direct tuition assistance for verified low-income students.</p>
                                                <div className="mt-4">
                                                    <button className="px-4 py-2 bg-gray-600 text-white text-sm font-semibold rounded-lg hover:bg-gray-700 transition">Contact Admin</button>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-10">
                                        <h3 className="text-xl font-bold text-gray-800 mb-4">Guidance & Next Steps</h3>
                                        <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
                                            <p className="text-gray-700 mb-4">
                                                Based on the current average score of <strong>{student.averageScore}%</strong>, here is our guidance:
                                            </p>
                                            <ul className="list-disc list-inside space-y-2 text-gray-600">
                                                {student.averageScore < 60 ? (
                                                    <>
                                                        <li>Encourage participation in after-school remedial classes to boost grades and unlock merit grants.</li>
                                                        <li>Monitor homework completion to ensure eligibility for future aid cycles.</li>
                                                    </>
                                                ) : (
                                                    <>
                                                        <li>Ensure consistent attendance to maintain grant eligibility.</li>
                                                        <li>Review the specific requirements for the detailed scholarships above.</li>
                                                    </>
                                                )}
                                                <li>Submit income verification documents to the school administration.</li>
                                            </ul>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="text-center py-10">
                                    <div className="bg-gray-100 w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4">
                                        <span className="text-3xl">🎓</span>
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-800">Explore Scholarships</h3>
                                    <p className="text-gray-600 mt-2 max-w-md mx-auto">
                                        No financial flags were detected in the student profile. You can still explore general merit-based scholarships.
                                    </p>
                                    <a href="https://www.buddy4study.com" target="_blank" rel="noopener noreferrer" className="mt-6 px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition">
                                        Browse External Scholarships
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ParentDashboard;
