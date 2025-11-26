
import React, { useState, useMemo } from 'react';
import { Appointment, User, Barber, Service } from './data';
import { format, differenceInDays, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { ReportCard, PieChart, BarChart, Pagination } from './ReportComponents';
import { PictureAsPdfIcon, TableChartIcon } from '../constants';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';


interface RelatoriosViewProps {
    appointments: Appointment[];
    clients: User[];
    barbers: Barber[];
    services: Service[];
}

type TableData = (string | number)[][];

const RelatoriosView: React.FC<RelatoriosViewProps> = ({ appointments, clients, barbers, services }) => {
    const today = new Date();
    const lastMonth = subMonths(today, 1);

    const [filters, setFilters] = useState({
        startDate: format(startOfMonth(lastMonth), 'yyyy-MM-dd'),
        endDate: format(endOfMonth(lastMonth), 'yyyy-MM-dd'),
        barberId: 'all',
        serviceId: 'all',
        daysSinceLastVisit: 30,
    });

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        if (name === 'daysSinceLastVisit') {
            setFilters(prev => ({ ...prev, daysSinceLastVisit: parseInt(value, 10) || 0 }));
        } else {
            setFilters(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleClearFilters = () => {
        setFilters({
            startDate: format(startOfMonth(lastMonth), 'yyyy-MM-dd'),
            endDate: format(endOfMonth(lastMonth), 'yyyy-MM-dd'),
            barberId: 'all',
            serviceId: 'all',
            daysSinceLastVisit: 30,
        });
    };
    
    const filteredAppointments = useMemo(() => {
        const start = new Date(filters.startDate);
        const end = new Date(filters.endDate);
        end.setHours(23, 59, 59, 999); 

        return appointments.filter(app => {
            const appDate = new Date(app.date);
            const isAfterStart = appDate >= start;
            const isBeforeEnd = appDate <= end;
            const barberMatch = filters.barberId === 'all' || app.barber === barbers.find(b => b.id.toString() === filters.barberId)?.name;
            const serviceMatch = filters.serviceId === 'all' || app.service === services.find(s => s.id.toString() === filters.serviceId)?.name;
            return isAfterStart && isBeforeEnd && barberMatch && serviceMatch;
        });
    }, [filters, appointments, barbers, services]);

    // --- Report Calculations ---

    const statusReport = useMemo(() => {
        const statusCounts = filteredAppointments.reduce((acc, app) => {
            acc[app.status] = (acc[app.status] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const total = filteredAppointments.length;
        if (total === 0) return { data: [], labels: [] };
        
        const data = [
            { value: statusCounts['Concluído'] || 0, color: '#10B981', label: 'Realizados' },
            { value: statusCounts['Cancelado'] || 0, color: '#EF4444', label: 'Cancelados' },
            { value: statusCounts['Pendente'] || 0, color: '#3B82F6', label: 'Pendentes/Ausentes' },
        ].filter(item => item.value > 0);

        const labels = data.map(d => `${d.label}: ${d.value} (${((d.value/total)*100).toFixed(1)}%)`);

        return { data, labels };
    }, [filteredAppointments]);

    const financialReport = useMemo(() => {
        const report = barbers.reduce((acc, barber) => {
            acc[barber.name] = { total: 0, commission: 0, count: 0 };
            return acc;
        }, {} as Record<string, { total: number; commission: number, count: number }>);

        filteredAppointments.forEach(app => {
            if (app.status === 'Concluído') {
                const barber = barbers.find(b => b.name === app.barber);
                const service = services.find(s => s.name === app.service);
                if (barber && service && report[barber.name]) {
                    report[barber.name].total += service.price;
                    report[barber.name].commission += service.price * (barber.commission / 100);
                    report[barber.name].count++;
                }
            }
        });
        const tableData = Object.entries(report)
            .filter(([, data]) => data.total > 0)
            .sort(([, a], [, b]) => b.total - a.total)
            .map(([name, data]) => [name, `R$ ${data.total.toFixed(2)}`, `R$ ${data.commission.toFixed(2)}`, data.count]);
        return { tableHeaders: ['Barbeiro', 'Faturamento Total', 'Comissão (Valor)', 'Nº de Atendimentos'], tableData };
    }, [filteredAppointments, barbers, services]);


    const daysWithoutVisitReport = useMemo(() => {
        const clientLastVisit: Record<string, { date: Date, service: string, barber: string }> = {};

        // Filter for past, completed appointments to find the true last visit
        const pastCompletedAppointments = appointments.filter(
            app => new Date(app.date) <= today && app.status === 'Concluído'
        );

        pastCompletedAppointments.forEach(app => {
            const appDate = new Date(app.date);
            if (!clientLastVisit[app.client] || appDate > clientLastVisit[app.client].date) {
                clientLastVisit[app.client] = { date: appDate, service: app.service, barber: app.barber };
            }
        });

        const tableData = Object.entries(clientLastVisit)
            .map(([clientName, lastVisit]) => {
                const daysDiff = differenceInDays(today, lastVisit.date);
                const clientData = clients.find(c => c.name === clientName);
                return {
                    name: clientName,
                    phone: clientData?.phone || 'N/A',
                    days: daysDiff,
                    lastService: lastVisit.service,
                    lastBarber: lastVisit.barber,
                };
            })
            // Ensure comparison is between numbers
            .filter(c => c.days >= Number(filters.daysSinceLastVisit))
            .sort((a, b) => b.days - a.days)
            .map(c => [c.name, c.phone, `${c.days} dias`, c.lastService, c.lastBarber]);
        
        return {
            tableHeaders: ['Cliente', 'Telefone', 'Dias Sem Vir', 'Último Serviço', 'Último Barbeiro'],
            tableData: tableData
        };
    }, [appointments, clients, filters.daysSinceLastVisit, today]);

    const clientsWithOneVisitReport = useMemo(() => {
        const visitCounts = filteredAppointments.reduce((acc, app) => {
            acc[app.client] = (acc[app.client] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const clientsWithOneVisit = Object.keys(visitCounts).filter(name => visitCounts[name] === 1);

        const tableData = filteredAppointments
            .filter(app => clientsWithOneVisit.includes(app.client))
            .map(app => [app.client, format(new Date(app.date), 'dd/MM/yyyy'), app.service, app.barber]);
        
        return {
            tableHeaders: ['Cliente', 'Data da Visita', 'Serviço', 'Barbeiro'],
            tableData
        };
    }, [filteredAppointments]);

    const clientsWithNoVisitReport = useMemo(() => {
        const clientsWhoVisited = new Set(appointments.map(a => a.client));
        const tableData = clients
            .filter(client => !clientsWhoVisited.has(client.name))
            .map(c => [c.name, c.phone, c.email, 'N/A']); // Assuming no registration date in data model
        return {
            tableHeaders: ['Nome', 'Telefone', 'Email', 'Data de Cadastro'],
            tableData
        };
    }, [clients, appointments]);

    const handleExportPDF = () => {
        const doc = new jsPDF();
        const title = "Relatórios da Barbearia";
        const filterText = `Período: ${format(new Date(filters.startDate), 'dd/MM/yyyy')} a ${format(new Date(filters.endDate), 'dd/MM/yyyy')}`;

        doc.setFontSize(18);
        doc.text(title, 14, 22);
        doc.setFontSize(11);
        doc.text(filterText, 14, 30);

        autoTable(doc, {
            head: [['Agendamentos por Status']],
            body: statusReport.labels.map(label => [label]),
            startY: 40,
        });

        const allReports = [
            { title: 'Relatório Financeiro por Barbeiro', ...financialReport },
            { title: 'Clientes Sem Vir (Retenção)', ...daysWithoutVisitReport },
            { title: 'Clientes com Apenas 1 Agendamento no Período', ...clientsWithOneVisitReport },
            { title: 'Clientes Cadastrados Sem Agendamentos', ...clientsWithNoVisitReport },
        ];
        
        allReports.forEach(report => {
            if (report.tableData.length > 0) {
                 autoTable(doc, {
                    head: [report.tableHeaders],
                    body: report.tableData,
                    startY: (doc as any).lastAutoTable.finalY + 10,
                    headStyles: { fillColor: [251, 191, 36] }, // brand-yellow
                    didDrawPage: (data) => {
                        doc.setFontSize(14);
                        doc.text(report.title, data.settings.margin.left, 15);
                    }
                });
            }
        });
        
        doc.save(`relatorio_barberpro_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
    };

    const handleExportExcel = () => {
        const wb = XLSX.utils.book_new();

        const summaryData = [
            ['Relatórios da Barbearia'], [],
            ['Filtros Aplicados'],
            ['Data Inicial', format(new Date(filters.startDate), 'dd/MM/yyyy')],
            ['Data Final', format(new Date(filters.endDate), 'dd/MM/yyyy')],
            ['Barbeiro', filters.barberId === 'all' ? 'Todos' : barbers.find(b => b.id.toString() === filters.barberId)?.name],
            ['Serviço', filters.serviceId === 'all' ? 'Todos' : services.find(s => s.id.toString() === filters.serviceId)?.name],
            [],
            ['Agendamentos por Status'],
            ...statusReport.labels.map(label => [label])
        ];
        const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
        XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumo');

        const wsFinancial = XLSX.utils.aoa_to_sheet([financialReport.tableHeaders, ...financialReport.tableData]);
        XLSX.utils.book_append_sheet(wb, wsFinancial, 'Financeiro por Barbeiro');

        const wsRetention = XLSX.utils.aoa_to_sheet([daysWithoutVisitReport.tableHeaders, ...daysWithoutVisitReport.tableData]);
        XLSX.utils.book_append_sheet(wb, wsRetention, 'Retenção de Clientes');

        const wsOneVisit = XLSX.utils.aoa_to_sheet([clientsWithOneVisitReport.tableHeaders, ...clientsWithOneVisitReport.tableData]);
        XLSX.utils.book_append_sheet(wb, wsOneVisit, 'Clientes 1 Visita');
        
        const wsNoVisit = XLSX.utils.aoa_to_sheet([clientsWithNoVisitReport.tableHeaders, ...clientsWithNoVisitReport.tableData]);
        XLSX.utils.book_append_sheet(wb, wsNoVisit, 'Clientes Sem Visitas');

        XLSX.writeFile(wb, `relatorio_barberpro_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
    };

    const renderPaginatedTable = (headers: string[], data: TableData, reportKey: string) => {
        const [currentPage, setCurrentPage] = useState(1);
        const itemsPerPage = 5;
        const totalPages = Math.ceil(data.length / itemsPerPage);
        const paginatedData = data.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

        return (
            <>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>{headers.map(h => <th key={h} scope="col" className="px-4 py-3">{h}</th>)}</tr>
                        </thead>
                        <tbody>
                            {paginatedData.map((row, rIndex) => (
                                <tr key={`${reportKey}-row-${rIndex}`} className="bg-white border-b hover:bg-gray-50">
                                    {row.map((cell, cIndex) => <td key={`${reportKey}-cell-${rIndex}-${cIndex}`} className="px-4 py-3 font-medium text-gray-800 whitespace-nowrap">{cell}</td>)}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {data.length === 0 && <p className="text-center py-8 text-brand-text">Nenhum dado encontrado para os filtros selecionados.</p>}
                {totalPages > 1 && <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />}
            </>
        )
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-brand-dark">Relatórios da Barbearia</h1>
            
            {/* Filters */}
            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                    <div>
                        <label className="form-label" htmlFor="startDate">Data Inicial</label>
                        <input className="form-input" type="date" id="startDate" name="startDate" value={filters.startDate} onChange={handleFilterChange} />
                    </div>
                    <div>
                        <label className="form-label" htmlFor="endDate">Data Final</label>
                        <input className="form-input" type="date" id="endDate" name="endDate" value={filters.endDate} onChange={handleFilterChange} />
                    </div>
                    <div>
                        <label className="form-label" htmlFor="barberId">Barbeiro</label>
                        <select className="form-select" id="barberId" name="barberId" value={filters.barberId} onChange={handleFilterChange}>
                            <option value="all">Todos</option>
                            {barbers.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="form-label" htmlFor="serviceId">Serviço</label>
                        <select className="form-select" id="serviceId" name="serviceId" value={filters.serviceId} onChange={handleFilterChange}>
                            <option value="all">Todos</option>
                            {services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-between mt-4 pt-4 border-t">
                     <div className="flex items-center space-x-4">
                        <button onClick={() => console.log('Applying filters...')} className="bg-brand-yellow hover:bg-brand-yellow-dark text-gray-800 font-bold py-2 px-4 rounded-lg">
                            Aplicar Filtros
                        </button>
                        <button onClick={handleClearFilters} className="text-sm font-medium text-gray-600 hover:text-brand-dark">
                            Limpar Filtros
                        </button>
                    </div>
                    <div className="flex items-center space-x-2 mt-4 sm:mt-0">
                        <button onClick={handleExportPDF} className="flex items-center text-sm bg-red-100 text-red-700 font-semibold px-3 py-2 rounded-lg hover:bg-red-200">
                           <PictureAsPdfIcon className="w-5 h-5 mr-2" /> Exportar PDF
                        </button>
                        <button onClick={handleExportExcel} className="flex items-center text-sm bg-green-100 text-green-700 font-semibold px-3 py-2 rounded-lg hover:bg-green-200">
                           <TableChartIcon className="w-5 h-5 mr-2" /> Exportar Excel
                        </button>
                    </div>
                </div>
            </div>

            {/* Reports Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                 <ReportCard title={`Agendamentos por Status (${filteredAppointments.length} total)`}>
                    <div className="flex flex-col md:flex-row items-center justify-around space-y-4 md:space-y-0 md:space-x-4">
                        <PieChart data={statusReport.data} />
                        <div className="text-sm space-y-1">{statusReport.labels.map((label, i) => <div key={i}>{label}</div>)}</div>
                    </div>
                </ReportCard>
                 <ReportCard title="Relatório Financeiro por Barbeiro">
                     {renderPaginatedTable(financialReport.tableHeaders, financialReport.tableData, 'finance')}
                 </ReportCard>
                <ReportCard title="Clientes Sem Vir (Retenção)">
                    <div className="mb-4">
                        <label htmlFor="daysSinceLastVisit" className="form-label text-sm">Mostrar clientes que não vêm há mais de (dias):</label>
                        <input type="number" name="daysSinceLastVisit" value={filters.daysSinceLastVisit} onChange={handleFilterChange} className="form-input w-24 ml-2 p-1 text-sm"/>
                    </div>
                    {renderPaginatedTable(daysWithoutVisitReport.tableHeaders, daysWithoutVisitReport.tableData, 'retention')}
                 </ReportCard>
                <ReportCard title="Clientes com Apenas 1 Agendamento no Período">
                     {renderPaginatedTable(clientsWithOneVisitReport.tableHeaders, clientsWithOneVisitReport.tableData, 'one-visit')}
                </ReportCard>
                 <ReportCard title="Clientes Cadastrados Sem Agendamentos">
                     {renderPaginatedTable(clientsWithNoVisitReport.tableHeaders, clientsWithNoVisitReport.tableData, 'no-visit')}
                </ReportCard>
            </div>
        </div>
    );
};

export default RelatoriosView;