import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const StaffDashboard = () => {
    const { user, token, logout } = useAuth();
    const navigate = useNavigate();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    // Initial State for a new student matching Backend Student.java
    const initialStudentState = {
        name: '',
        rollNumber: '',
        email: '',
        parentEmail: '',
        age: 15,
        gender: 'Male',
        location: 'Urban',
        academicLevel: '10th',

        // Lists - simplistic handling for demo
        // In real app, we'd have dynamic add/remove for these
        currentGrades: [60, 65, 70, 60],
        historicalGrades: [55, 60, 65, 60],
        testScores: [60, 60],

        gradeProgression: 'Stable',
        assignmentCompletionRate: 80,

        // Attendance
        attendancePct: 90,
        dailyAttendanceRecords: 180,
        numberOfAbsences: 5,
        lateArrivals: 2,

        // Behavior
        disciplinaryIncidents: 0,
        participationClassActivities: 7, // 1-10
        extraCurricularInvolvement: 0, // 1-10 or count
        homeworkCompletionRate: 80, // Legacy support

        // Socio-Economic
        familyIncome: 500000,
        parentEducation: 'Secondary',
        financialIssues: false, // Boolean
        numSiblings: 1,
        singleParent: false, // Boolean

        // Access
        distanceKm: 2.0,
        transportAvailable: true, // Boolean
        parentEngagement: 'Medium',
        previousDropoutInFamily: false, // Boolean
        healthIssues: false // Boolean
    };

    const [newStudent, setNewStudent] = useState(initialStudentState);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);



    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/staff/students`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStudents(res.data);
        } catch (error) {
            console.error("Error fetching students:", error);
        }
    };

    const [rawCsvInput, setRawCsvInput] = useState({ historical: '', test: '' });

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation: Student email cannot be same as Staff email
        if (user && user.email && newStudent.email === user.email) {
            alert("Error: Student cannot be registered with a Staff email address.");
            return;
        }

        setLoading(true);
        try {
            // Prepare payload
            // Parse CSV strings into arrays
            const parseCsv = (str) => str.split(',').map(s => parseFloat(s.trim())).filter(n => !isNaN(n));

            const payload = {
                ...newStudent,
                historicalGrades: parseCsv(rawCsvInput.historical),
                testScores: parseCsv(rawCsvInput.test)
            };

            if (editingId) {
                await axios.put(`${import.meta.env.VITE_API_URL}/api/staff/students/${editingId}`, payload, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.post(`${import.meta.env.VITE_API_URL}/api/staff/students`, payload, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
            setShowForm(false);
            setEditingId(null);
            setNewStudent(initialStudentState);
            setRawCsvInput({ historical: '', test: '' });
            fetchStudents();
        } catch (error) {
            console.error("Error saving student:", error);
            alert("Failed to save student. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (student) => {
        // Merge with initial to ensure new fields are present even if backend didn't send them
        setNewStudent({
            ...initialStudentState,
            ...student,
            // Ensure lists are initialized if null from backend
            subjectGrades: student.subjectGrades || [],
            currentGrades: student.currentGrades || [],
            historicalGrades: student.historicalGrades || [],
            testScores: student.testScores || []
        });

        // Initialize Raw CSV Inputs
        setRawCsvInput({
            historical: (student.historicalGrades || []).join(', '),
            test: (student.testScores || []).join(', ')
        });

        setEditingId(student.id);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this student record?")) return;
        try {
            await axios.delete(`${import.meta.env.VITE_API_URL}/api/staff/students/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchStudents();
        } catch (error) {
            console.error(error);
        }
    };

    const parseRecommendations = (jsonString) => {
        if (!jsonString) return [];
        try {
            return JSON.parse(jsonString);
        } catch (e) {
            return [];
        }
    };

    const [activeTab, setActiveTab] = useState('dashboard');
    const [searchTerm, setSearchTerm] = useState('');

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
            {/* Header */}
            <header className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <span className="text-2xl">🎓</span>
                        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                            Smart Education Staff Portal
                        </h1>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Search Student..."
                                className="pl-10 pr-4 py-2 border rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
                        </div>
                        <button onClick={handleLogout} className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors">
                            Logout
                        </button>
                    </div>
                </div>

                {/* Navigation Tabs */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2">
                    <div className="flex space-x-4 border-b border-gray-200">
                        <button
                            onClick={() => { setActiveTab('dashboard'); setShowForm(false); }}
                            className={`py-3 px-4 text-sm font-bold border-b-2 transition-colors ${activeTab === 'dashboard' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                        >
                            📊 Student Data
                        </button>
                        <button
                            onClick={() => { setActiveTab('analytics'); setShowForm(false); }}
                            className={`py-3 px-4 text-sm font-bold border-b-2 transition-colors ${activeTab === 'analytics' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                        >
                            📈 Analytics
                        </button>
                        <button
                            onClick={() => { setActiveTab('management'); setShowForm(false); }}
                            className={`py-3 px-4 text-sm font-bold border-b-2 transition-colors ${activeTab === 'management' ? 'border-purple-600 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                        >
                            📝 Student Management
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                {/* TAB 1: RISK DASHBOARD */}
                {activeTab === 'dashboard' && (
                    <div className="fade-in">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-2xl font-bold text-gray-800">Student Risk Analysis</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {filteredStudents.map(student => {
                                const recs = parseRecommendations(student.aiRecommendations);
                                return (
                                    <div key={student.id} className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
                                        <div className={`h-2 w-full ${student.riskCategory === 'High' ? 'bg-red-500' : student.riskCategory === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'}`}></div>

                                        <div className="p-6 flex-1">
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <h3 className="font-bold text-xl text-gray-800 mb-1">{student.name}</h3>
                                                    <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">{student.rollNumber} • {student.email}</p>
                                                    <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">{student.academicLevel} • {student.location}</p>
                                                </div>
                                                <div className={`flex flex-col items-end`}>
                                                    <span className={`text-2xl font-bold ${student.riskCategory === 'High' ? 'text-red-600' : student.riskCategory === 'Medium' ? 'text-yellow-600' : 'text-green-600'}`}>
                                                        {Math.round(student.riskScore || 0)}%
                                                    </span>
                                                    <span className="text-xs font-bold text-gray-400 uppercase">Risk Score</span>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-3 gap-2 mb-6 text-center bg-gray-50 p-3 rounded-lg">
                                                <div>
                                                    <div className="text-xs text-gray-400 font-semibold mb-1">Attendance</div>
                                                    <div className={`font-bold ${student.attendancePct < 75 ? 'text-red-500' : 'text-gray-700'}`}>{student.attendancePct}%</div>
                                                </div>
                                                <div>
                                                    <div className="text-xs text-gray-400 font-semibold mb-1">Avg Score</div>
                                                    <div className="font-bold text-gray-700">{student.averageScore ? Number(student.averageScore).toFixed(2) : 'N/A'}</div>
                                                </div>
                                                <div>
                                                    <div className="text-xs text-gray-400 font-semibold mb-1">Progression</div>
                                                    <div className="font-bold text-gray-700">{student.gradeProgression || 'Stable'}</div>
                                                </div>
                                            </div>

                                            {recs.length > 0 && (
                                                <div className="mb-4">
                                                    <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">AI Recommendations:</h4>
                                                    <ul className="space-y-2">
                                                        {recs.slice(0, 2).map((rec, idx) => (
                                                            <li key={idx} className="text-xs bg-blue-50 text-blue-700 p-2 rounded border border-blue-100 flex gap-2">
                                                                <span>🤖</span>
                                                                <span>{rec.action}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* TAB: ANALYTICS */}
                {activeTab === 'analytics' && (
                    <div className="fade-in max-w-4xl mx-auto">
                        <div className="text-center mb-8">
                            <h2 className="text-3xl font-bold text-gray-800">Risk Distribution Overview</h2>
                            <p className="text-gray-500">Visualizing student risk levels across the institution.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Chart Card */}
                            <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 flex flex-col items-center justify-center">
                                <div className="w-72 h-72 relative">
                                    <Doughnut
                                        data={{
                                            labels: ['High Risk', 'Medium Risk', 'Low Risk'],
                                            datasets: [
                                                {
                                                    data: [
                                                        students.filter(s => s.riskCategory === 'High').length,
                                                        students.filter(s => s.riskCategory === 'Medium').length,
                                                        students.filter(s => s.riskCategory === 'Low').length,
                                                    ],
                                                    backgroundColor: [
                                                        'rgba(239, 68, 68, 0.8)', // Red
                                                        'rgba(234, 179, 8, 0.8)', // Yellow
                                                        'rgba(34, 197, 94, 0.8)', // Green
                                                    ],
                                                    borderColor: [
                                                        'rgba(239, 68, 68, 1)',
                                                        'rgba(234, 179, 8, 1)',
                                                        'rgba(34, 197, 94, 1)',
                                                    ],
                                                    borderWidth: 2,
                                                    hoverOffset: 4
                                                },
                                            ],
                                        }}
                                        options={{
                                            cutout: '70%',
                                            plugins: {
                                                legend: {
                                                    position: 'bottom',
                                                    labels: {
                                                        font: { family: 'sans-serif', size: 12, weight: 'bold' },
                                                        padding: 20,
                                                        usePointStyle: true
                                                    }
                                                }
                                            }
                                        }}
                                    />
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                        <div className="text-center">
                                            <div className="text-3xl font-bold text-gray-800">{students.length}</div>
                                            <div className="text-xs text-gray-400 uppercase font-bold tracking-wider">Total Students</div>
                                        </div>
                                    </div>
                                </div>
                            </div>


                            {/* Chart Card 2: Financial Issues */}
                            <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 flex flex-col items-center justify-center">
                                <h3 className="text-xl font-bold text-gray-700 mb-4">Financial Support Needs</h3>
                                <div className="w-72 h-72 relative">
                                    <Doughnut
                                        data={{
                                            labels: ['Financial Aid Needed', 'Stable'],
                                            datasets: [
                                                {
                                                    data: [
                                                        students.filter(s => s.financialIssues).length,
                                                        students.filter(s => !s.financialIssues).length,
                                                    ],
                                                    backgroundColor: [
                                                        'rgba(249, 115, 22, 0.8)', // Orange
                                                        'rgba(59, 130, 246, 0.8)', // Blue
                                                    ],
                                                    borderColor: [
                                                        'rgba(249, 115, 22, 1)',
                                                        'rgba(59, 130, 246, 1)',
                                                    ],
                                                    borderWidth: 2,
                                                    hoverOffset: 4
                                                },
                                            ],
                                        }}
                                        options={{
                                            cutout: '60%',
                                            plugins: {
                                                legend: {
                                                    position: 'bottom',
                                                    labels: {
                                                        font: { family: 'sans-serif', size: 12, weight: 'bold' },
                                                        padding: 20,
                                                        usePointStyle: true
                                                    }
                                                }
                                            }
                                        }}
                                    />
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                        <div className="text-center mt-8">
                                            <div className="text-2xl font-bold text-orange-600">
                                                {((students.filter(s => s.financialIssues).length / students.length) * 100).toFixed(0)}%
                                            </div>
                                            <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Need Aid</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Stats Card */}
                            <div className="space-y-4">
                                <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-red-500">
                                    <h3 className="text-lg font-bold text-red-700">High Risk Attention</h3>
                                    <p className="text-3xl font-bold text-gray-800 my-2">{students.filter(s => s.riskCategory === 'High').length}</p>
                                    <p className="text-sm text-gray-500">Students require immediate intervention.</p>
                                </div>
                                <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-yellow-500">
                                    <h3 className="text-lg font-bold text-yellow-700">Medium Risk Watch</h3>
                                    <p className="text-3xl font-bold text-gray-800 my-2">{students.filter(s => s.riskCategory === 'Medium').length}</p>
                                    <p className="text-sm text-gray-500">Students showing early warning signs.</p>
                                </div>
                                <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500">
                                    <h3 className="text-lg font-bold text-green-700">Low Risk (Stable)</h3>
                                    <p className="text-3xl font-bold text-gray-800 my-2">{students.filter(s => s.riskCategory === 'Low').length}</p>
                                    <p className="text-sm text-gray-500">Students performing well.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )
                }

                {/* TAB 2: MANAGEMENT / CRUD */}
                {
                    activeTab === 'management' && (
                        <div className="fade-in">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold text-gray-800">Student Records Management</h2>
                                <button
                                    onClick={() => {
                                        setShowForm(!showForm);
                                        setEditingId(null);
                                        setNewStudent(initialStudentState);
                                    }}
                                    className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-medium shadow-sm hover:shadow-md hover:bg-blue-700 transition"
                                >
                                    {showForm ? 'Close Form' : '+ Add New Student'}
                                </button>
                            </div>

                            {showForm && (
                                <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-10 border border-gray-100 fade-in">
                                    <div className="bg-gray-50 px-8 py-4 border-b border-gray-100 flex justify-between items-center">
                                        <h3 className="text-lg font-bold text-gray-700">
                                            {editingId ? 'Edit Student Profile' : 'Register New Student'}
                                        </h3>
                                        <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                                    </div>

                                    <form onSubmit={handleSubmit} className="p-8">
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                                            {/* 1. PERSONAL */}
                                            <div className="space-y-4">
                                                <h4 className="font-semibold text-blue-600 border-b pb-1">👤 Personal Details</h4>
                                                <input placeholder="Full Name" className="w-full p-2 border rounded" value={newStudent.name} onChange={e => setNewStudent({ ...newStudent, name: e.target.value })} required />
                                                <div className="flex gap-2">
                                                    <input placeholder="Roll Number" className="w-1/2 p-2 border rounded" value={newStudent.rollNumber} onChange={e => setNewStudent({ ...newStudent, rollNumber: e.target.value })} required />
                                                    <input type="number" placeholder="Age" className="w-1/2 p-2 border rounded" value={newStudent.age} onChange={e => setNewStudent({ ...newStudent, age: parseInt(e.target.value) })} required />
                                                </div>
                                                <div className="flex gap-2">
                                                    <input type="email" placeholder="Student Email" className="w-1/2 p-2 border rounded" value={newStudent.email} onChange={e => setNewStudent({ ...newStudent, email: e.target.value })} required />
                                                    <input type="email" placeholder="Parent Email" className="w-1/2 p-2 border rounded" value={newStudent.parentEmail} onChange={e => setNewStudent({ ...newStudent, parentEmail: e.target.value })} required />
                                                </div>
                                                <div className="flex gap-2">
                                                    <select className="w-1/2 p-2 border rounded" value={newStudent.gender} onChange={e => setNewStudent({ ...newStudent, gender: e.target.value })}>
                                                        <option>Male</option><option>Female</option><option>Other</option>
                                                    </select>
                                                    <select className="w-1/2 p-2 border rounded" value={newStudent.location} onChange={e => setNewStudent({ ...newStudent, location: e.target.value })}>
                                                        <option>Urban</option><option>Rural</option><option>Semi-Urban</option>
                                                    </select>
                                                </div>
                                                <div className="flex gap-2">
                                                    <div className="flex-1">
                                                        <label className="text-xs text-gray-500">Siblings</label>
                                                        <input type="number" className="w-full p-2 border rounded" value={newStudent.numSiblings} onChange={e => setNewStudent({ ...newStudent, numSiblings: parseInt(e.target.value) })} />
                                                    </div>
                                                    <div className="flex-1">
                                                        <label className="text-xs text-gray-500">Distance (km)</label>
                                                        <input type="number" step="0.1" className="w-full p-2 border rounded" value={newStudent.distanceKm} onChange={e => setNewStudent({ ...newStudent, distanceKm: parseFloat(e.target.value) })} />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* 2. ACADEMIC */}
                                            <div className="space-y-4">
                                                <h4 className="font-semibold text-blue-600 border-b pb-1">📚 Academic</h4>

                                                {/* Subject Grades List */}
                                                <div className="bg-gray-50 p-2 rounded border border-gray-200">
                                                    <div className="flex justify-between items-center mb-2">
                                                        <label className="text-xs font-bold text-gray-500 uppercase">Current Subject Grades</label>
                                                        <button type="button" onClick={() => setNewStudent({ ...newStudent, subjectGrades: [...(newStudent.subjectGrades || []), { subjectName: '', score: 0, grade: '' }] })} className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded hover:bg-blue-200">+ Add</button>
                                                    </div>
                                                    <div className="space-y-2 max-h-32 overflow-y-auto">
                                                        {(newStudent.subjectGrades || []).map((grade, index) => (
                                                            <div key={index} className="flex gap-2 items-center">
                                                                <input placeholder="Subject" className="flex-1 p-1 border rounded text-xs" value={grade.subjectName} onChange={(e) => { const list = [...(newStudent.subjectGrades || [])]; list[index].subjectName = e.target.value; setNewStudent({ ...newStudent, subjectGrades: list }); }} />
                                                                <input type="number" step="0.01" placeholder="Scr" className="w-12 p-1 border rounded text-xs" value={grade.score} onChange={(e) => { const list = [...(newStudent.subjectGrades || [])]; list[index].score = parseFloat(e.target.value); setNewStudent({ ...newStudent, subjectGrades: list }); }} />
                                                                <button type="button" onClick={() => { const list = newStudent.subjectGrades.filter((_, i) => i !== index); setNewStudent({ ...newStudent, subjectGrades: list }); }} className="text-red-400 font-bold px-1">✕</button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* Historical & Test Scores (CSV Input) */}
                                                <div>
                                                    <label className="text-xs text-gray-500 block mb-1">Historical Grades (CSV: 70.5, 80.2...)</label>
                                                    <input
                                                        className="w-full p-2 border rounded"
                                                        placeholder="e.g. 70.5, 85.0, 90.5"
                                                        value={rawCsvInput.historical}
                                                        onChange={e => setRawCsvInput({ ...rawCsvInput, historical: e.target.value })}
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-xs text-gray-500 block mb-1">Test Scores (CSV: 85.5, 90.0...)</label>
                                                    <input
                                                        className="w-full p-2 border rounded"
                                                        placeholder="e.g. 80.5, 85.0"
                                                        value={rawCsvInput.test}
                                                        onChange={e => setRawCsvInput({ ...rawCsvInput, test: e.target.value })}
                                                    />
                                                </div>

                                                <div className="flex gap-2">
                                                    <div className="flex-1">
                                                        <label className="text-xs text-gray-500">Assignment %</label>
                                                        <input type="number" step="0.1" className="w-full p-2 border rounded" value={newStudent.assignmentCompletionRate} onChange={e => setNewStudent({ ...newStudent, assignmentCompletionRate: parseFloat(e.target.value) })} />
                                                    </div>
                                                    <div className="flex-1">
                                                        <label className="text-xs text-gray-500">Homework %</label>
                                                        <input type="number" step="0.1" className="w-full p-2 border rounded" value={newStudent.homeworkCompletionRate} onChange={e => setNewStudent({ ...newStudent, homeworkCompletionRate: parseFloat(e.target.value) })} />
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="text-xs text-gray-500">Grade Progression</label>
                                                    <select className="w-full p-2 border rounded" value={newStudent.gradeProgression} onChange={e => setNewStudent({ ...newStudent, gradeProgression: e.target.value })}>
                                                        <option>Stable</option><option>Improving</option><option>Declining</option>
                                                    </select>
                                                </div>
                                            </div>

                                            {/* 3. ATTENDANCE & BEHAVIOR */}
                                            <div className="space-y-4">
                                                <h4 className="font-semibold text-blue-600 border-b pb-1">⏱️ Attendance & Behavior</h4>

                                                <div className="grid grid-cols-2 gap-2 bg-gray-50 p-2 rounded">
                                                    <div><label className="text-xs">Attendance %</label><input type="number" className="w-full p-1 border rounded" value={newStudent.attendancePct} onChange={e => setNewStudent({ ...newStudent, attendancePct: parseFloat(e.target.value) })} /></div>
                                                    <div><label className="text-xs">Absences</label><input type="number" className="w-full p-1 border rounded" value={newStudent.numberOfAbsences} onChange={e => setNewStudent({ ...newStudent, numberOfAbsences: parseInt(e.target.value) })} /></div>
                                                    <div><label className="text-xs">Late Arrivals</label><input type="number" className="w-full p-1 border rounded" value={newStudent.lateArrivals} onChange={e => setNewStudent({ ...newStudent, lateArrivals: parseInt(e.target.value) })} /></div>
                                                    <div><label className="text-xs">Total Days</label><input type="number" className="w-full p-1 border rounded" value={newStudent.dailyAttendanceRecords} onChange={e => setNewStudent({ ...newStudent, dailyAttendanceRecords: parseInt(e.target.value) })} /></div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-2">
                                                    <div>
                                                        <label className="text-xs text-gray-500">Discipline Incidents</label>
                                                        <input type="number" className="w-full p-2 border rounded" value={newStudent.disciplinaryIncidents} onChange={e => setNewStudent({ ...newStudent, disciplinaryIncidents: parseInt(e.target.value) })} />
                                                    </div>
                                                    <div>
                                                        <label className="text-xs text-gray-500">Participation (1-10)</label>
                                                        <input type="number" max="10" className="w-full p-2 border rounded" value={newStudent.participationClassActivities} onChange={e => setNewStudent({ ...newStudent, participationClassActivities: parseInt(e.target.value) })} />
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="text-xs text-gray-500">Extra Curricular Score (1-10)</label>
                                                    <input type="number" max="10" className="w-full p-2 border rounded" value={newStudent.extraCurricularInvolvement} onChange={e => setNewStudent({ ...newStudent, extraCurricularInvolvement: parseInt(e.target.value) })} />
                                                </div>
                                            </div>

                                            {/* 4. SOCIO-ECONOMIC & RISK */}
                                            <div className="space-y-4">
                                                <h4 className="font-semibold text-blue-600 border-b pb-1">📋 Background Data</h4>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <div>
                                                        <label className="text-xs text-gray-500">Income</label>
                                                        <input type="number" className="w-full p-2 border rounded" placeholder="Annual Income (₹)" value={newStudent.familyIncome} onChange={e => setNewStudent({ ...newStudent, familyIncome: e.target.value })} />
                                                    </div>
                                                    <div>
                                                        <label className="text-xs text-gray-500">Parent Edu.</label>
                                                        <select className="w-full p-2 border rounded" value={newStudent.parentEducation} onChange={e => setNewStudent({ ...newStudent, parentEducation: e.target.value })}>
                                                            <option>Secondary</option><option>Graduate</option><option>PostGraduate</option>
                                                        </select>
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="text-xs text-gray-500">Parent Engagement</label>
                                                    <select className="w-full p-2 border rounded" value={newStudent.parentEngagement} onChange={e => setNewStudent({ ...newStudent, parentEngagement: e.target.value })}>
                                                        <option>Low</option><option>Medium</option><option>High</option>
                                                    </select>
                                                </div>

                                                <div className="space-y-2 mt-2 bg-yellow-50 p-3 rounded">
                                                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                                                        <input type="checkbox" checked={newStudent.financialIssues} onChange={e => setNewStudent({ ...newStudent, financialIssues: e.target.checked })} />
                                                        Financial Issues?
                                                    </label>
                                                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                                                        <input type="checkbox" checked={newStudent.singleParent} onChange={e => setNewStudent({ ...newStudent, singleParent: e.target.checked })} />
                                                        Single Parent?
                                                    </label>
                                                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                                                        <input type="checkbox" checked={newStudent.previousDropoutInFamily} onChange={e => setNewStudent({ ...newStudent, previousDropoutInFamily: e.target.checked })} />
                                                        Family History of Dropout?
                                                    </label>
                                                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                                                        <input type="checkbox" checked={newStudent.healthIssues} onChange={e => setNewStudent({ ...newStudent, healthIssues: e.target.checked })} />
                                                        Health Issues Reported?
                                                    </label>
                                                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                                                        <input type="checkbox" checked={newStudent.transportAvailable} onChange={e => setNewStudent({ ...newStudent, transportAvailable: e.target.checked })} />
                                                        Transport Available?
                                                    </label>
                                                </div>
                                            </div>

                                        </div>

                                        <div className="mt-8 flex justify-end gap-3 pt-4 border-t border-gray-100">
                                            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2 rounded-lg text-gray-600 hover:bg-gray-100 font-medium">Cancel</button>
                                            <button type="submit" disabled={loading} className="px-8 py-2 bg-blue-600 text-white rounded-lg font-bold shadow hover:bg-blue-700 transition">
                                                {loading ? 'Saving...' : (editingId ? 'Update Student' : 'Create Student')}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            )}

                            {/* LIST VIEW */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <table className="w-full text-left">
                                    <thead className="bg-gray-50 border-b border-gray-200">
                                        <tr>
                                            <th className="p-4 font-semibold text-gray-600">Name</th>
                                            <th className="p-4 font-semibold text-gray-600">Roll No</th>
                                            <th className="p-4 font-semibold text-gray-600">Risk Level</th>
                                            <th className="p-4 font-semibold text-gray-600">Progress</th>
                                            <th className="p-4 font-semibold text-gray-600 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {filteredStudents.map(student => (
                                            <tr key={student.id} className="hover:bg-gray-50 transition">
                                                <td className="p-4 font-medium text-gray-800">{student.name}</td>
                                                <td className="p-4 text-gray-600">{student.rollNumber}</td>
                                                <td className="p-4">
                                                    <span className={`px-2 py-1 rounded text-xs font-bold ${student.riskCategory === 'High' ? 'bg-red-100 text-red-700' : student.riskCategory === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                                                        {student.riskCategory}
                                                    </span>
                                                </td>
                                                <td className="p-4 text-gray-600">{student.gradeProgression}</td>
                                                <td className="p-4 text-right space-x-2">
                                                    <button onClick={() => handleEdit(student)} className="px-3 py-1 text-sm bg-blue-50 text-blue-600 rounded hover:bg-blue-100 font-medium">Edit</button>
                                                    <button onClick={() => handleDelete(student.id)} className="px-3 py-1 text-sm bg-red-50 text-red-600 rounded hover:bg-red-100 font-medium">Delete</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {students.length === 0 && <div className="p-8 text-center text-gray-500">No students found.</div>}
                            </div>
                        </div>
                    )
                }

            </main >
        </div >
    );
};

export default StaffDashboard;
