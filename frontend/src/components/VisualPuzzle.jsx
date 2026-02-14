import React from 'react';

const VisualPuzzle = ({ question }) => {
    const { id, visualType } = question;

    // Helper to render common shapes
    const renderCommonShape = (type, color = "#6b7280") => {
        switch (type) {
            case 'triangle': return <polygon points="50,10 90,90 10,90" fill={color} />;
            case 'square': return <rect x="10" y="10" width="80" height="80" fill={color} />;
            case 'circle': return <circle cx="50" cy="50" r="40" fill={color} />;
            case 'pentagon': return <polygon points="50,10 90,40 75,90 25,90 10,40" fill={color} />;
            case 'star': return <polygon points="50,10 61,40 95,40 67,60 78,90 50,70 22,90 33,60 5,40 39,40" fill={color} />;
            default: return null;
        }
    };

    // Render specific visuals based on ID
    const renderContent = () => {
        switch (id) {
            // Pattern: ▲, ■, ●, ▲, ■, ...? -> ●
            case 301:
                return (
                    <svg viewBox="0 0 400 100" className="w-full h-auto">
                        <path d="M50 20 L80 80 L20 80 Z" fill="#3b82f6" /> {/* Triangle */}
                        <text x="50" y="95" textAnchor="middle" fontSize="12" fill="#9ca3af">1</text>

                        <rect x="120" y="20" width="60" height="60" fill="#10b981" /> {/* Square */}
                        <text x="150" y="95" textAnchor="middle" fontSize="12" fill="#9ca3af">2</text>

                        <circle cx="250" cy="50" r="30" fill="#ef4444" /> {/* Circle */}
                        <text x="250" y="95" textAnchor="middle" fontSize="12" fill="#9ca3af">3</text>

                        <path d="M350 20 L380 80 L320 80 Z" fill="#3b82f6" /> {/* Triangle */}
                        <text x="350" y="95" textAnchor="middle" fontSize="12" fill="#9ca3af">4</text>
                    </svg>
                );

            // Count triangles in Pentagram
            case 302:
                return (
                    <svg viewBox="0 0 200 200" className="w-48 h-48 mx-auto">
                        <polygon points="100,10 123,80 195,80 137,122 159,190 100,148 41,190 63,122 5,80 77,80"
                            fill="none" stroke="#6366f1" strokeWidth="3" />
                        <text x="100" y="200" textAnchor="middle" fontSize="12" fill="#9ca3af">Pentagram Star</text>
                    </svg>
                );

            // Clock hand moves 90deg clockwise. 12 -> 3
            case 303:
                return (
                    <svg viewBox="0 0 300 120" className="w-full h-auto">
                        {/* Clock 1: 12:00 */}
                        <g transform="translate(50, 60)">
                            <circle r="40" fill="none" stroke="#374151" strokeWidth="2" />
                            <line x1="0" y1="0" x2="0" y2="-30" stroke="#ef4444" strokeWidth="3" /> {/* Hand Up */}
                            <text y="55" textAnchor="middle" fontSize="10">Start</text>
                        </g>

                        {/* Arrow */}
                        <path d="M110 60 L130 60 L125 55 M130 60 L125 65" stroke="#9ca3af" fill="none" />

                        {/* Clock 2: ? */}
                        <g transform="translate(190, 60)">
                            <circle r="40" fill="none" stroke="#374151" strokeWidth="2" strokeDasharray="4 4" />
                            <text y="5" textAnchor="middle" fontSize="24" fill="#9ca3af">?</text>
                            <text y="55" textAnchor="middle" fontSize="10">Next (90° CW)</text>
                        </g>
                    </svg>
                );

            // Odd one: Circle, Ellipse, Oval, Square
            case 304:
                return (
                    <div className="grid grid-cols-4 gap-4">
                        <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#8b5cf6" /><text x="50" y="95" textAnchor="middle" fontSize="14">A</text></svg>
                        <svg viewBox="0 0 100 100"><ellipse cx="50" cy="50" rx="40" ry="25" fill="#8b5cf6" /><text x="50" y="95" textAnchor="middle" fontSize="14">B</text></svg>
                        <svg viewBox="0 0 100 100"><ellipse cx="50" cy="50" rx="25" ry="40" fill="#8b5cf6" /><text x="50" y="95" textAnchor="middle" fontSize="14">C</text></svg>
                        <svg viewBox="0 0 100 100"><rect x="15" y="15" width="70" height="70" fill="#8b5cf6" /><text x="50" y="95" textAnchor="middle" fontSize="14">D</text></svg>
                    </div>
                );

            // Series: AB, BC, CD...
            case 305:
                return (
                    <div className="flex gap-4 justify-center text-2xl font-bold font-mono text-gray-700">
                        <div className="p-4 border rounded bg-white">AB</div>
                        <div className="p-4 border rounded bg-white">BC</div>
                        <div className="p-4 border rounded bg-white">CD</div>
                        <div className="p-4 border rounded bg-gray-100 text-gray-400">??</div>
                    </div>
                );

            // Dodecagon (12 sides)
            case 306:
                return (
                    <svg viewBox="0 0 200 200" className="w-48 h-48 mx-auto">
                        <polygon points="100,10 150,25 185,60 195,100 185,140 150,175 100,190 50,175 15,140 5,100 15,60 50,25"
                            fill="none" stroke="#10b981" strokeWidth="3" />
                        <text x="100" y="110" textAnchor="middle" fontSize="14" fill="#6b7280">Count the sides</text>
                    </svg>
                );

            // Rotation: N -> NE -> E -> SE
            case 307:
                return (
                    <div className="flex justify-center gap-4">
                        <div className="w-16 h-16 border rounded-full flex items-center justify-center relative bg-white">
                            <div className="absolute top-2 w-1 h-6 bg-red-500 rounded-full"></div>
                        </div>
                        <div className="w-16 h-16 border rounded-full flex items-center justify-center relative bg-white">
                            <div className="absolute top-2 right-4 w-1 h-6 bg-red-500 rounded-full transform rotate-45 origin-bottom"></div>
                        </div>
                        <div className="w-16 h-16 border rounded-full flex items-center justify-center relative bg-white">
                            <div className="absolute right-2 w-6 h-1 bg-red-500 rounded-full"></div>
                        </div>
                        <div className="w-16 h-16 border rounded-full flex items-center justify-center relative bg-gray-100">
                            <span className="text-2xl">?</span>
                        </div>
                    </div>
                );

            // Odd: Cube, Sphere, Prism, Triangle
            case 308:
                return (
                    <div className="grid grid-cols-4 gap-4 items-center">
                        <div className="text-center"><span className="text-4xl">🧊</span><div className="text-xs mt-1">Cube</div></div>
                        <div className="text-center"><span className="text-4xl">🔮</span><div className="text-xs mt-1">Sphere</div></div>
                        <div className="text-center"><span className="text-4xl">💎</span><div className="text-xs mt-1">Prism</div></div>
                        <div className="text-center"><span className="text-4xl">🔺</span><div className="text-xs mt-1">Triangle</div></div>
                    </div>
                );

            // Pattern: X, O, X, O...
            case 309:
                return (
                    <div className="flex gap-6 justify-center text-4xl font-bold text-gray-700">
                        <div className="text-blue-500">X</div>
                        <div className="text-green-500">O</div>
                        <div className="text-blue-500">X</div>
                        <div className="text-green-500">O</div>
                        <div className="text-gray-300">?</div>
                    </div>
                );

            // Dodecahedron (3D) - Hard to draw, use placeholder icon
            case 310:
                return (
                    <div className="text-center">
                        <div className="text-6xl mb-2">🎲</div>
                        <p className="text-sm text-gray-500">Geometric Solid (Dodecahedron)</p>
                    </div>
                );

            // Arrow Turn 45 Left (North -> NW)
            case 311:
                return (
                    <svg viewBox="0 0 200 100" className="w-full h-auto">
                        <defs>
                            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
                                <polygon points="0 0, 10 3.5, 0 7" fill="#ef4444" />
                            </marker>
                        </defs>
                        <line x1="50" y1="80" x2="50" y2="40" stroke="#ef4444" strokeWidth="4" markerEnd="url(#arrowhead)" />
                        <text x="50" y="95" textAnchor="middle" fontSize="12">Start (N)</text>

                        <text x="100" y="60" textAnchor="middle" fontSize="20">➔</text>

                        <line x1="150" y1="80" x2="130" y2="40" stroke="#9ca3af" strokeWidth="4" strokeDasharray="4 4" markerEnd="url(#arrowhead)" />
                        <text x="150" y="95" textAnchor="middle" fontSize="12">Next?</text>
                    </svg>
                );

            // Odd: M, W, E, 3
            case 312:
                return (
                    <div className="flex gap-8 justify-center text-5xl font-bold text-gray-800 font-sans">
                        <div>M</div>
                        <div>W</div>
                        <div>E</div>
                        <div>3</div>
                    </div>
                );

            // Dot Pattern: 1, 2, 3...
            case 313:
                return (
                    <div className="flex gap-6 justify-center items-end">
                        <div className="w-8 h-8 rounded-full bg-blue-500"></div>
                        <div className="flex flex-col gap-1">
                            <div className="w-8 h-8 rounded-full bg-blue-500"></div>
                            <div className="w-8 h-8 rounded-full bg-blue-500"></div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="w-8 h-8 rounded-full bg-blue-500"></div>
                            <div className="w-8 h-8 rounded-full bg-blue-500"></div>
                            <div className="w-8 h-8 rounded-full bg-blue-500"></div>
                        </div>
                        <div className="w-20 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-400 text-2xl">?</div>
                    </div>
                );

            // Cube Vertices
            case 314:
                return (
                    <svg viewBox="0 0 200 200" className="w-48 h-48 mx-auto">
                        <rect x="50" y="50" width="100" height="100" fill="none" stroke="#374151" strokeWidth="2" />
                        <rect x="80" y="20" width="100" height="100" fill="none" stroke="#374151" strokeWidth="2" />
                        <line x1="50" y1="50" x2="80" y2="20" stroke="#374151" strokeWidth="2" />
                        <line x1="150" y1="50" x2="180" y2="20" stroke="#374151" strokeWidth="2" />
                        <line x1="50" y1="150" x2="80" y2="120" stroke="#374151" strokeWidth="2" />
                        <line x1="150" y1="150" x2="180" y2="120" stroke="#374151" strokeWidth="2" />
                    </svg>
                );

            // Clockwise 180. East -> ?
            case 315:
                return (
                    <div className="flex flex-col items-center">
                        <div className="relative w-32 h-32 rounded-full border-2 border-gray-200">
                            <div className="absolute top-1/2 left-1/2 w-14 h-1 bg-red-500 origin-left transform -translate-y-1/2"></div>
                            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 text-xs text-gray-400">N</div>
                            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 text-xs text-gray-400">S</div>
                            <div className="absolute left-0 top-1/2 transform -translate-y-1/2 text-xs text-gray-400">W</div>
                            <div className="absolute right-0 top-1/2 transform -translate-y-1/2 text-xs text-gray-400">E</div>
                        </div>
                        <p className="mt-2 text-sm text-gray-600">Start: Pointing East. Rotate 180°.</p>
                    </div>
                );

            // Odd Shape: Triangle, Square, Circle, Rectangle
            case 316:
                return (
                    <div className="grid grid-cols-4 gap-4">
                        <svg viewBox="0 0 100 100"><polygon points="50,15 90,85 10,85" fill="#10b981" /></svg>
                        <svg viewBox="0 0 100 100"><rect x="15" y="15" width="70" height="70" fill="#10b981" /></svg>
                        <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="35" fill="#10b981" /></svg>
                        <svg viewBox="0 0 100 100"><rect x="10" y="30" width="80" height="40" fill="#10b981" /></svg>
                    </div>
                );

            // Pattern: Red, Blue, Red, Blue
            case 317:
                return (
                    <div className="flex gap-4 justify-center">
                        <div className="w-12 h-12 bg-red-500 rounded-full"></div>
                        <div className="w-12 h-12 bg-blue-500 rounded-full"></div>
                        <div className="w-12 h-12 bg-red-500 rounded-full"></div>
                        <div className="w-12 h-12 bg-blue-500 rounded-full"></div>
                        <div className="w-12 h-12 border-2 border-dashed border-gray-300 rounded-full flex items-center justify-center text-gray-400">?</div>
                    </div>
                );

            // Edges in Tetrahedron
            case 318:
                return (
                    <svg viewBox="0 0 200 200" className="w-48 h-48 mx-auto">
                        <polygon points="100,20 30,150 170,150" fill="none" stroke="#8b5cf6" strokeWidth="2" />
                        <line x1="100" y1="20" x2="100" y2="100" stroke="#8b5cf6" strokeWidth="2" strokeDasharray="4 4" />
                        <line x1="30" y1="150" x2="100" y2="100" stroke="#8b5cf6" strokeWidth="2" strokeDasharray="4 4" />
                        <line x1="170" y1="150" x2="100" y2="100" stroke="#8b5cf6" strokeWidth="2" strokeDasharray="4 4" />
                        <text x="100" y="180" textAnchor="middle" fontSize="12" fill="#6b7280">Tetrahedron</text>
                    </svg>
                );

            // Flip Vertical Arrow Up
            case 319:
                return (
                    <div className="flex gap-10 justify-center items-center">
                        <div className="text-center">
                            <div className="text-4xl">⬆️</div>
                            <div className="text-xs mt-1">Image</div>
                        </div>
                        <div className="text-2xl text-gray-400">| Mirror</div>
                        <div className="w-12 h-12 border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400">?</div>
                    </div>
                );

            // Odd: A, F, Z, E
            case 320:
                return (
                    <div className="flex gap-8 justify-center text-5xl font-bold text-gray-800 font-sans border-b-2 border-gray-200 pb-4">
                        <div>A</div>
                        <div>F</div>
                        <div>Z</div>
                        <div>E</div>
                    </div>
                );

            default:
                // Fallback for any other ID
                return (
                    <div className="text-center text-gray-400 p-10">
                        <span className="text-4xl block mb-2">🧩</span>
                        Visual Component
                    </div>
                );
        }
    };

    return (
        <div className="border border-gray-200 p-6 rounded-xl bg-gray-50 flex justify-center items-center min-h-[200px]">
            {renderContent()}
        </div>
    );
};

export default VisualPuzzle;
