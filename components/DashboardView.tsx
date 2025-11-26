
import React, { useState, useMemo } from 'react';
import { AgendaIcon, ArrowRightIcon } from '../constants';
import { Appointment, Barber, Service } from './data';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, getWeek, startOfMonth, endOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { BarChart } from './ReportComponents';

const StatCard: React.FC<{ title: string; value: string; change: string; icon: React.ReactNode; }> = ({ title, value, change, icon }) => (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-center justify-between">
        <div>
            <p className="text-sm text-brand-text font-medium">{title}</p>
            <p className="text-3xl font-bold text-brand-dark mt-1">{value}</p>
            <p className="text-xs text-green-600 mt-1">{change}</p>
        </div>
        <div className="bg-yellow-100 p-3 rounded-full">
            {icon}
        </div>
    </div>
);

interface DashboardViewProps {
    appointments: Appointment[];
    barbers: Barber[];
    services: Service[];
}

const DashboardView: React.FC<DashboardViewProps> = ({ appointments, barbers, services }) => {
    const [chartView, setChartView] = useState<'week' | 'month'>('month');
    const todayAppointments = appointments.slice(0, 4);
    const topBarber = barbers[0];

    const servicePriceMap = useMemo(() => 
        services.reduce((map, service) => {
            map[service.name] = service.price;
            return map;
        }, {} as Record<string, number>), 
    [services]);

    const performanceData = useMemo(() => {
        const today = new Date();
        const completedAppointments = appointments.filter(
            app => app.status === 'Concluído'
        );

        if (chartView === 'week') {
            const start = startOfWeek(today, { locale: ptBR });
            const end = endOfWeek(today, { locale: ptBR });
            const weekDays = eachDayOfInterval({ start, end });

            const data = weekDays.map(day => {
                const dayTotal = completedAppointments
                    .filter(app => isSameDay(new Date(app.date), day))
                    .reduce((sum, app) => sum + (servicePriceMap[app.service] || 0), 0);
                
                return {
                    label: format(day, 'EEE', { locale: ptBR }),
                    value: Math.round(dayTotal),
                };
            });
            return data;
        } else { // month view
            const start = startOfMonth(today);
            const end = endOfMonth(today);

            const weeklyTotals: Record<string, number> = {};

            completedAppointments
                .filter(app => {
                    const appDate = new Date(app.date);
                    return appDate >= start && appDate <= end;
                })
                .forEach(app => {
                    const weekNumber = getWeek(new Date(app.date), { locale: ptBR });
                    const key = `Sem ${weekNumber}`;
                    weeklyTotals[key] = (weeklyTotals[key] || 0) + (servicePriceMap[app.service] || 0);
                });

            const data = Object.entries(weeklyTotals)
                .map(([label, total]) => ({
                    label,
                    value: Math.round(total)
                }))
                .sort((a,b) => {
                    const numA = parseInt(a.label.split(' ')[1]);
                    const numB = parseInt(b.label.split(' ')[1]);
                    return numA - numB;
                });
            return data;
        }
    }, [chartView, appointments, servicePriceMap]);

    return (
        <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Faturamento Hoje" value="R$ 2.450" change="+12.5% vs ontem" icon={<i className="fas fa-dollar-sign text-xl text-brand-yellow-dark"></i>} />
                <StatCard title="Atendimentos Hoje" value="28" change="+3 vs ontem" icon={<AgendaIcon className="w-6 h-6 text-brand-yellow-dark" />} />
                <StatCard title="Ticket Médio" value="R$ 87,50" change="+5.2% vs ontem" icon={<i className="fas fa-receipt text-xl text-brand-yellow-dark"></i>} />
                <StatCard title="Taxa de Ocupação" value="82%" change="-1.0% vs ontem" icon={<i className="fas fa-percent text-xl text-brand-yellow-dark"></i>} />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Performance Chart */}
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
                        <h3 className="font-bold text-lg text-brand-dark">Desempenho {chartView === 'week' ? 'Semanal' : 'Mensal'}</h3>
                        <div className="flex bg-gray-100 p-1 rounded-lg mt-2 sm:mt-0">
                             <button 
                                 onClick={() => setChartView('week')} 
                                 className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${chartView === 'week' ? 'bg-white shadow text-brand-yellow-dark' : 'text-brand-text hover:text-brand-dark'}`}
                             >
                                 Semana
                             </button>
                             <button 
                                 onClick={() => setChartView('month')} 
                                 className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${chartView === 'month' ? 'bg-white shadow text-brand-yellow-dark' : 'text-brand-text hover:text-brand-dark'}`}
                             >
                                 Mês
                             </button>
                        </div>
                    </div>
                    {/* Chart */}
                    <div className="h-64 flex items-center justify-center">
                        {performanceData.length > 0 ? (
                            <BarChart data={performanceData} />
                        ) : (
                            <p className="text-brand-text">Sem dados de faturamento para o período.</p>
                        )}
                    </div>
                </div>

                {/* Top Barber */}
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="font-bold text-lg text-brand-dark mb-4">Barbeiro do Mês</h3>
                    {topBarber && <div className="flex flex-col items-center text-center">
                        <img className="h-24 w-24 rounded-full object-cover mb-4 ring-4 ring-brand-yellow" src={topBarber.avatar} alt={topBarber.name} />
                        <h4 className="font-bold text-xl">{topBarber.name}</h4>
                        <p className="text-sm text-brand-text">{topBarber.email}</p>
                        <div className="mt-4 bg-yellow-50 text-brand-yellow-dark font-bold py-2 px-4 rounded-lg">
                            124 Atendimentos
                        </div>
                    </div>}
                </div>
            </div>

            {/* Today's Appointments */}
            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-lg text-brand-dark">Agenda de Hoje</h3>
                    <button className="flex items-center text-sm font-semibold text-brand-yellow-dark hover:underline">
                        Ver agenda completa <ArrowRightIcon className="w-4 h-4 ml-1" />
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3">Horário</th>
                                <th scope="col" className="px-6 py-3">Cliente</th>
                                <th scope="col" className="px-6 py-3">Barbeiro</th>
                                <th scope="col" className="px-6 py-3">Serviço</th>
                                <th scope="col" className="px-6 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {todayAppointments.map(app => (
                                <tr key={app.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">{format(new Date(app.date), 'HH:mm')}</td>
                                    <td className="px-6 py-4">{app.client}</td>
                                    <td className="px-6 py-4">{app.barber}</td>
                                    <td className="px-6 py-4">{app.service}</td>
                                    <td className="px-6 py-4">
                                        <span className="px-2 py-1 font-semibold leading-tight text-green-700 bg-green-100 rounded-full">
                                            {app.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default DashboardView;
