import React from 'react';

// --- ReportCard Component ---
export const ReportCard: React.FC<{ title: string; children: React.ReactNode; }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-bold text-brand-dark mb-4 pb-2 border-b">{title}</h3>
        <div>{children}</div>
    </div>
);

// --- PieChart Component ---
interface PieChartDataItem {
    value: number;
    color: string;
    label?: string;
}
interface PieChartProps {
    data: PieChartDataItem[];
    size?: number;
}
export const PieChart: React.FC<PieChartProps> = ({ data, size = 120 }) => {
    const total = data.reduce((acc, item) => acc + item.value, 0);
    if (total === 0) return <div className="flex items-center justify-center text-brand-text" style={{width: size, height: size}}>Sem dados</div>;
    
    let cumulative = 0;
    const paths = data.map(item => {
        const startAngle = (cumulative / total) * 360;
        const endAngle = ((cumulative + item.value) / total) * 360;
        cumulative += item.value;

        const start = polarToCartesian(size / 2, size / 2, size / 2, endAngle);
        const end = polarToCartesian(size / 2, size / 2, size / 2, startAngle);
        
        const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
        
        const d = [
            "M", size / 2, size / 2,
            "L", start.x, start.y,
            "A", size / 2, size / 2, 0, largeArcFlag, 0, end.x, end.y,
            "Z"
        ].join(" ");
        
        return <path key={item.color} d={d} fill={item.color} />;
    });

    function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
        const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
        return {
            x: centerX + (radius * Math.cos(angleInRadians)),
            y: centerY + (radius * Math.sin(angleInRadians))
        };
    }

    return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            {paths}
        </svg>
    );
};

// --- BarChart Component ---
interface BarChartDataItem {
    label: string;
    value: number;
}
interface BarChartProps {
    data: BarChartDataItem[];
    color?: string;
}
export const BarChart: React.FC<BarChartProps> = ({ data, color = '#FBBF24' }) => {
    // Check for empty data to avoid errors and show a message
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-brand-text">
                Sem dados para exibir.
            </div>
        );
    }

    const maxValue = Math.max(...data.map(d => d.value), 1); // Use 1 as minimum to avoid division by zero
    const chartHeight = 150;
    const topPadding = 20; // Space for the value labels above the bars
    const bottomPadding = 20; // Space for the x-axis labels below the bars
    const svgHeight = chartHeight + topPadding + bottomPadding;

    // Define bar and gap size for the viewBox calculation
    const barWidth = 35;
    const gap = 15;
    const svgWidth = data.length * (barWidth + gap) - gap; // Total width for the viewBox

    return (
        <div className="w-full h-full">
            <svg
                width="100%"
                height="100%"
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                preserveAspectRatio="xMinYMid meet"
                className="font-sans"
            >
                {data.map((item, index) => {
                    const x = index * (barWidth + gap);
                    
                    // Calculate bar height relative to the max value and chart height
                    const barHeight = Math.max(((item.value || 0) / maxValue) * chartHeight, 0); 
                    const y = chartHeight - barHeight + topPadding;
                    
                    return (
                        <g key={item.label}>
                            {/* The bar itself */}
                            <rect x={x} y={y} width={barWidth} height={barHeight} fill={color} rx="4" ry="4" />
                            
                            {/* X-axis Label (e.g., "Sem 36") */}
                            <text 
                                x={x + barWidth / 2} 
                                y={chartHeight + topPadding + 15} 
                                textAnchor="middle" 
                                fontSize="12" 
                                fill="#6B7280"
                            >
                                {item.label}
                            </text>
                            
                            {/* Value Label (e.g., "150") */}
                            <text 
                                x={x + barWidth / 2} 
                                y={y - 5} 
                                textAnchor="middle" 
                                fontSize="12" 
                                fontWeight="bold" 
                                fill="#111827"
                            >
                                {item.value}
                            </text>
                        </g>
                    );
                })}
            </svg>
        </div>
    );
};


// --- Pagination Component ---
interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}
export const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
    const pageNumbers = [];
    for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
    }

    return (
        <nav className="flex justify-center items-center space-x-2 mt-4">
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50"
            >
                Anterior
            </button>
            {pageNumbers.map(number => (
                <button
                    key={number}
                    onClick={() => onPageChange(number)}
                    className={`px-3 py-1 text-sm font-medium border rounded-md ${
                        currentPage === number 
                        ? 'bg-brand-yellow text-gray-800 border-brand-yellow' 
                        : 'text-gray-700 bg-white border-gray-300 hover:bg-gray-100'
                    }`}
                >
                    {number}
                </button>
            ))}
            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50"
            >
                Próximo
            </button>
        </nav>
    );
};
