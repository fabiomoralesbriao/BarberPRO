import React from 'react';
import { User, Appointment } from './data';
import { CloseIcon, AgendaIcon, ServicosIcon, BarbeirosIcon, RelatoriosIcon } from '../constants';
import { format } from 'date-fns';

interface ClientHistoryModalProps {
    client: User;
    appointments: Appointment[];
    onClose: () => void;
}

const ClientHistoryModal: React.FC<ClientHistoryModalProps> = ({ client, appointments, onClose }) => {
    const clientAppointments = appointments
        .filter(app => app.client === client.name)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4 animate-fade-in-down" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
                <div className="p-5 border-b flex justify-between items-center sticky top-0 bg-white rounded-t-2xl">
                    <h3 className="text-xl font-bold text-brand-dark">Histórico de: {client.name}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100">
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto">
                    {clientAppointments.length > 0 ? (
                        <ul className="space-y-4">
                            {clientAppointments.map(app => (
                                <li key={app.id} className="p-4 border rounded-lg bg-gray-50/50 transform transition-transform hover:scale-[1.02] hover:shadow-sm">
                                    <div className="flex items-center text-gray-800 font-semibold mb-3 border-b pb-2">
                                        <AgendaIcon className="w-5 h-5 mr-3 text-brand-yellow-dark" />
                                        <span>Data: {format(new Date(app.date), 'dd/MM/yyyy')}</span>
                                    </div>
                                    <div className="pl-1 space-y-2 text-sm">
                                        <div className="flex items-center text-gray-600">
                                            <ServicosIcon className="w-5 h-5 mr-3 text-gray-400" />
                                            <span><span className="font-medium text-gray-800">Serviço:</span> {app.service}</span>
                                        </div>
                                        <div className="flex items-center text-gray-600">
                                            <BarbeirosIcon className="w-5 h-5 mr-3 text-gray-400" />
                                            <span><span className="font-medium text-gray-800">Profissional:</span> {app.barber}</span>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="text-center py-16">
                            <RelatoriosIcon className="w-12 h-12 mx-auto text-gray-300" />
                            <h4 className="mt-4 text-lg font-semibold text-brand-dark">Nenhum Registro</h4>
                            <p className="text-brand-text mt-1">Este cliente ainda não possui agendamentos.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ClientHistoryModal;