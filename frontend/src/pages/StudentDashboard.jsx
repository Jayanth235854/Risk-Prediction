import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);
import { getRandomQuestions } from '../data/iqQuestions';
import VisualPuzzle from '../components/VisualPuzzle';

const StudentDashboard = () => {
    const { token, logout } = useAuth();
    const navigate = useNavigate();
    const [student, setStudent] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');

    // NLP State
    const [showVoiceAnalysis, setShowVoiceAnalysis] = useState(false);
    const [voiceText, setVoiceText] = useState('');
    const [voiceResult, setVoiceResult] = useState(null);
    const [analyzing, setAnalyzing] = useState(false);

    const fetchTestHistory = React.useCallback(async () => {
        if (student && student.rollNumber) {
            try {
                const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/test-results/student/${student.rollNumber}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setTestHistory(response.data);
            } catch (error) {
                console.error("Error fetching test history:", error);
            }
        }
    }, [student, token]);

    useEffect(() => {
        if (activeTab === 'iq-test') {
            fetchTestHistory();
        }
    }, [activeTab, fetchTestHistory]);

    // IQ Test State
    const [testActive, setTestActive] = useState(false);
    const [testQuestions, setTestQuestions] = useState([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [userAnswers, setUserAnswers] = useState({});
    const [testScore, setTestScore] = useState(null);
    const [showTestResult, setShowTestResult] = useState(false);

    // Timer State
    const [timeLeft, setTimeLeft] = useState(60);

    // Test Metadata
    // Test Metadata
    const [testStartTime, setTestStartTime] = useState(null);
    const [testEndTime, setTestEndTime] = useState(null);
    const [testHistory, setTestHistory] = useState([]);

    const startIQTest = () => {
        const questions = getRandomQuestions();
        setTestQuestions(questions);
        setTestActive(true);
        setCurrentQuestionIndex(0);
        setUserAnswers({});
        setTestScore(null);
        setShowTestResult(false);
        setTimeLeft(60); // Reset timer
        setTestStartTime(new Date());
        setTestEndTime(null);
    };

    const handleAnswer = (questionId, option) => {
        setUserAnswers(prev => ({ ...prev, [questionId]: option }));
    };

    // Memoize submit method to be safe for dependencies
    const submitTest = React.useCallback(async () => {
        let score = 0;
        testQuestions.forEach(q => {
            if (userAnswers[q.id] === q.answer) {
                score++;
            }
        });
        setTestScore(score);
        const endTime = new Date();
        setTestEndTime(endTime);
        setShowTestResult(true);
        setTestActive(false);

        // Save Result to Backend
        if (student && student.rollNumber) {
            try {
                const payload = {
                    rollNumber: student.rollNumber,
                    score: score,
                    totalQuestions: testQuestions.length,
                    testDate: testStartTime.toISOString().split('T')[0],
                    startTime: testStartTime.toTimeString().split(' ')[0],
                    endTime: endTime.toTimeString().split(' ')[0]
                };
                await axios.post(`${import.meta.env.VITE_API_URL}/api/test-results`, payload, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                fetchTestHistory(); // Refresh history
            } catch (error) {
                console.error("Error saving test result:", error);
            }
        }
    }, [testQuestions, userAnswers, student, token, testStartTime, fetchTestHistory]);

    const handleNextQuestion = React.useCallback(() => {
        if (currentQuestionIndex < testQuestions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            setTimeLeft(60); // Reset timer for next question
        } else {
            submitTest();
        }
    }, [currentQuestionIndex, testQuestions, submitTest]);

    // Timer Logic
    useEffect(() => {
        let timer;
        if (testActive && !showTestResult) {
            timer = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        handleNextQuestion();
                        return 60;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [testActive, showTestResult, handleNextQuestion]);

    const analyzeVoice = async () => {
        setAnalyzing(true);
        try {
            const [sentimentRes, intentRes] = await Promise.all([
                axios.post(`${import.meta.env.VITE_API_URL}/api/student/nlp/sentiment`, voiceText, {
                    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'text/plain' }
                }),
                axios.post(`${import.meta.env.VITE_API_URL}/api/student/nlp/intent`, voiceText, {
                    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'text/plain' }
                })
            ]);

            const parseResponse = (data) => {
                if (typeof data === 'string') {
                    try { return JSON.parse(data); } catch (e) { return data; }
                }
                return data;
            };

            const sentimentData = parseResponse(sentimentRes.data);
            const intentData = parseResponse(intentRes.data);

            setVoiceResult({
                sentiment: sentimentData.sentiment,
                score: sentimentData.score,
                intent: intentData.intent
            });

        } catch (error) {
            console.error("NLP Error", error);
            alert("Analysis failed.");
        } finally {
            setAnalyzing(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/', { replace: true });
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/student/my-data`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setStudent(res.data);
            } catch (err) {
                console.error("Error fetching student data:", err);
                if (err.response && err.response.status === 404) {
                    alert("Profile not found. Please contact staff.");
                }
            }
        };
        fetchData();
    }, [token]);

    if (!student) return <div className="p-10 text-center">Loading your profile...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-12">
            <header className="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Welcome, {student.name}</h1>
                    <p className="text-gray-500">Roll No: {student.rollNumber} | Class: {student.academicLevel}</p>
                </div>
                <button onClick={handleLogout} className="px-5 py-2 bg-red-50 text-red-600 font-semibold rounded-lg hover:bg-red-100 transition">
                    Logout
                </button>
            </header>

            {/* Navigation Tabs */}
            <div className="flex space-x-4 mb-8 border-b border-gray-200">
                {['overview', 'academic', 'behavior', 'ai-insights', 'financial-support', 'iq-test'].map((tab) => (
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
                        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-8 rounded-2xl shadow-lg">
                            <h2 className="text-2xl font-bold mb-2">Solutions by AI</h2>
                            <p className="opacity-90">Personalized insights to help you improve.</p>
                            <button
                                onClick={() => setShowVoiceAnalysis(!showVoiceAnalysis)}
                                className="mt-4 bg-white text-indigo-600 px-5 py-2 rounded-lg font-bold shadow-sm hover:bg-indigo-50 transition"
                            >
                                {showVoiceAnalysis ? 'Hide Voice Analysis' : '🎙️ Analyze Voice/Text'}
                            </button>
                        </div>

                        {/* NLP Analysis Tool */}
                        {showVoiceAnalysis && (
                            <div className="bg-white border border-indigo-100 rounded-xl p-6 shadow-sm fade-in">
                                <h3 className="text-lg font-bold text-indigo-800 mb-4 flex items-center gap-2">
                                    <span>🎙️</span> Analyze Your Statement
                                </h3>
                                <div className="flex flex-col md:flex-row gap-6">
                                    <div className="flex-1">
                                        <textarea
                                            className="w-full h-32 p-4 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                                            placeholder="Type or paste text essentially capturing what you want to say (e.g., 'I am struggling with Math because...')"
                                            value={voiceText}
                                            onChange={(e) => setVoiceText(e.target.value)}
                                        ></textarea>
                                        <button
                                            onClick={analyzeVoice}
                                            disabled={analyzing || !voiceText}
                                            className="mt-3 bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50 transition"
                                        >
                                            {analyzing ? 'Analyzing...' : 'Analyze Text'}
                                        </button>
                                    </div>

                                    {voiceResult && (
                                        <div className="flex-1 bg-gray-50 p-4 rounded-lg border border-gray-200 shadow-inner">
                                            <div className="mb-3 border-b pb-2 border-gray-200">
                                                <div className="text-xs text-gray-500 uppercase font-bold">Detected Intent</div>
                                                <div className="text-lg font-bold text-indigo-900">{voiceResult.intent}</div>
                                            </div>
                                            <div className="flex gap-4">
                                                <div>
                                                    <div className="text-xs text-gray-500 uppercase font-bold">Sentiment</div>
                                                    <div className={`font-bold ${voiceResult.sentiment === 'Positive' ? 'text-green-600' : voiceResult.sentiment === 'Negative' ? 'text-red-600' : 'text-gray-600'}`}>
                                                        {voiceResult.sentiment}
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="text-xs text-gray-500 uppercase font-bold">Confidence</div>
                                                    <div className="font-bold text-gray-700">{(voiceResult.score * 100).toFixed(0)}%</div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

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
                                                            <li key={idx} className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
                                                                <div className="font-bold text-blue-800">{insight.category || 'Insight'}</div>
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
                                    <p className="text-xs text-uppercase text-gray-400 font-bold tracking-wider">PREDICTED RISK SCORE</p>
                                    <p className="text-2xl font-bold text-gray-800">
                                        {student.riskScore !== undefined && student.riskScore !== null
                                            ? Math.min(student.riskScore, 100).toFixed(1)
                                            : '0.0'}%
                                    </p>
                                </div>
                                {student.isDropoutRisk && (
                                    <div className="bg-red-50 text-red-700 px-4 py-2 rounded-lg text-sm font-bold border border-red-100">
                                        Dropout Risk Alert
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
                            <p className="opacity-90"> tailored guidance to help support your education.</p>
                        </div>

                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                            {student.financialIssues ? (
                                <>
                                    <div className="mb-8 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-r-lg">
                                        <h3 className="text-lg font-bold text-yellow-800">Financial Support Needed</h3>
                                        <p className="text-yellow-700 mt-1">Based on your background data, we have identified relevant financial aid opportunities for you.</p>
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
                                                Since you are maintaining an average score of <strong>{student.averageScore}%</strong>, we recommend focusing on:
                                            </p>
                                            <ul className="list-disc list-inside space-y-2 text-gray-600">
                                                {student.averageScore < 60 ? (
                                                    <>
                                                        <li><strong>Academic improvement:</strong> Improving your grades to above 60% will unlock 3 additional scholarship opportunities.</li>
                                                        <li>Attending after-school remedial classes (free for aid recipients).</li>
                                                    </>
                                                ) : (
                                                    <>
                                                        <li>Maintaining your current grades to keep scholarship eligibility.</li>
                                                        <li>Applying for the "Merit Excellence" program if you push your average above 85%.</li>
                                                    </>
                                                )}
                                                <li>Submitting your family income certificate to the admin office by end of month.</li>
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
                                        We haven't detected flagged financial concerns, but you can still explore merit-based external scholarships.
                                    </p>
                                    <a href="https://www.buddy4study.com" target="_blank" rel="noopener noreferrer" className="mt-6 px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition">
                                        Browse External Scholarships
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>
                )}
                {/* IQ TEST TAB */}
                {activeTab === 'iq-test' && (
                    <div className="space-y-6">
                        {!testActive && !showTestResult && (
                            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center fade-in">
                                <div className="mb-6"><span className="text-6xl">🧠</span></div>
                                <h3 className="text-2xl font-bold text-gray-800 mb-2">Ready to challenge your brain?</h3>
                                <p className="text-gray-600 mb-8 max-w-lg mx-auto">
                                    This test contains 30 questions (10 Logical, 10 Math, 10 Verbal) selected randomly from a pool of 300.
                                </p>
                                <button
                                    className="px-8 py-3 bg-pink-600 text-white font-bold rounded-full shadow-lg hover:bg-pink-700 hover:shadow-xl transition transform hover:-translate-y-1"
                                    onClick={startIQTest}
                                >
                                    Start IQ Test
                                </button>
                            </div>
                        )}

                        {/* Test History Table */}
                        {!testActive && !showTestResult && testHistory.length > 0 && (
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 fade-in mt-6">
                                <h3 className="text-xl font-bold text-gray-800 mb-4">Your Test History</h3>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-gray-100 text-gray-500 text-sm">
                                                <th className="py-2">Date</th>
                                                <th className="py-2">Start Time</th>
                                                <th className="py-2">End Time</th>
                                                <th className="py-2">Score</th>
                                                <th className="py-2">Performance</th>
                                            </tr>
                                        </thead>
                                        <tbody className="text-gray-700">
                                            {testHistory.map((result) => (
                                                <tr key={result.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition">
                                                    <td className="py-3">{new Date(result.testDate).toLocaleDateString()}</td>
                                                    <td className="py-3">{result.startTime}</td>
                                                    <td className="py-3">{result.endTime}</td>
                                                    <td className="py-3 font-bold">{result.score} / {result.totalQuestions}</td>
                                                    <td className="py-3">
                                                        <span className={`px-2 py-1 rounded text-xs font-semibold ${(result.score / result.totalQuestions) >= 0.8 ? 'bg-green-100 text-green-700' :
                                                            (result.score / result.totalQuestions) >= 0.5 ? 'bg-yellow-100 text-yellow-700' :
                                                                'bg-red-100 text-red-700'
                                                            }`}>
                                                            {Math.round((result.score / result.totalQuestions) * 100)}%
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {testActive && testQuestions.length > 0 && (
                            <div className="bg-white p-6 md:p-10 rounded-2xl shadow-lg border border-gray-100 fade-in">
                                <div className="flex justify-between items-center mb-6 border-b pb-4">
                                    <h3 className="text-xl font-bold text-gray-700">Question {currentQuestionIndex + 1} / {testQuestions.length}</h3>

                                    {/* Timer Display */}
                                    <div className={`px-4 py-2 rounded-full font-bold text-lg flex items-center gap-2 ${timeLeft <= 10 ? 'bg-red-100 text-red-600 animate-pulse' :
                                        timeLeft <= 30 ? 'bg-yellow-100 text-yellow-700' :
                                            'bg-green-100 text-green-700'
                                        }`}>
                                        <span>⏱️</span>
                                        <span>{timeLeft}s</span>
                                    </div>

                                    <span className="px-3 py-1 bg-gray-100 rounded-full text-sm font-semibold text-gray-600">
                                        {testQuestions[currentQuestionIndex].category}
                                    </span>
                                </div>

                                <h2 className="text-2xl font-semibold mb-8 text-gray-900 leading-relaxed">
                                    {testQuestions[currentQuestionIndex].question}
                                </h2>

                                {testQuestions[currentQuestionIndex].category === 'Visual' && (
                                    <div className="flex justify-center mb-8">
                                        <VisualPuzzle question={testQuestions[currentQuestionIndex]} />
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                                    {testQuestions[currentQuestionIndex].options.map((option, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => handleAnswer(testQuestions[currentQuestionIndex].id, option)}
                                            className={`p-4 rounded-xl border-2 text-left transition-all ${userAnswers[testQuestions[currentQuestionIndex].id] === option
                                                ? 'border-pink-500 bg-pink-50 text-pink-700 font-bold shadow-md'
                                                : 'border-gray-200 hover:border-pink-300 hover:bg-gray-50'
                                                }`}
                                        >
                                            {option}
                                        </button>
                                    ))}
                                </div>

                                <div className="flex justify-center mt-8 pt-6 border-t border-gray-100">
                                    {currentQuestionIndex < testQuestions.length - 1 ? (
                                        <button
                                            onClick={handleNextQuestion}
                                            disabled={!userAnswers[testQuestions[currentQuestionIndex].id]}
                                            className="px-8 py-2 bg-gray-800 text-white font-bold rounded-lg hover:bg-gray-700 disabled:opacity-50 transition"
                                        >
                                            Next &rarr;
                                        </button>
                                    ) : (
                                        <button
                                            onClick={submitTest}
                                            className="px-8 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 shadow-md transition"
                                        >
                                            Submit Test
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {showTestResult && (
                            <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 text-center fade-in">
                                <h2 className="text-3xl font-bold text-gray-800 mb-4">Test Completed!</h2>

                                {/* Result Metadata */}
                                {testStartTime && testEndTime && (
                                    <div className="flex flex-wrap justify-center gap-4 mb-8 text-sm text-gray-600 bg-gray-50 p-4 rounded-xl">
                                        <div className="px-4 py-2 bg-white rounded-lg shadow-sm border border-gray-100">
                                            <span className="block font-bold text-gray-400 text-xs">DATE</span>
                                            {testStartTime.toLocaleDateString()}
                                        </div>
                                        <div className="px-4 py-2 bg-white rounded-lg shadow-sm border border-gray-100">
                                            <span className="block font-bold text-gray-400 text-xs">START TIME</span>
                                            {testStartTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                        <div className="px-4 py-2 bg-white rounded-lg shadow-sm border border-gray-100">
                                            <span className="block font-bold text-gray-400 text-xs">END TIME</span>
                                            {testEndTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                )}

                                <div className="relative inline-block my-6">
                                    <svg className="w-40 h-40 transform -rotate-90">
                                        <circle cx="80" cy="80" r="70" stroke="#f3f4f6" strokeWidth="10" fill="none" />
                                        <circle
                                            cx="80" cy="80" r="70"
                                            stroke={testScore >= 20 ? "#10b981" : testScore >= 10 ? "#f59e0b" : "#ef4444"}
                                            strokeWidth="10"
                                            fill="none"
                                            strokeDasharray="440"
                                            strokeDashoffset={440 - (440 * testScore / 30)}
                                            className="transition-all duration-1000 ease-out"
                                        />
                                    </svg>
                                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                                        <span className="text-4xl font-bold text-gray-800">{testScore}</span>
                                        <span className="text-gray-400 block text-sm">out of 30</span>
                                    </div>
                                </div>

                                <p className="text-lg text-gray-600 mb-8">
                                    {testScore >= 25 ? "Outstanding! You have exceptional cognitive skills." :
                                        testScore >= 15 ? "Good job! You have solid reasoning abilities." :
                                            "Keep practicing! Your skills will improve with time."}
                                </p>

                                <button
                                    onClick={() => { setShowTestResult(false); setTestActive(false); }}
                                    className="px-6 py-2 border-2 border-gray-200 text-gray-600 font-semibold rounded-lg hover:border-gray-400 transition"
                                >
                                    Return to Dashboard
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentDashboard;
