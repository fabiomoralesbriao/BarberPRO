
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import DashboardView from './components/DashboardView';
import AgendaView from './components/AgendaView';
import BarbeirosView from './components/BarbeirosView';
import ServicosView from './components/ServicosView';
import ClientesView from './components/ClientesView';
import RelatoriosView from './components/RelatoriosView';
import ConfiguracoesView from './components/ConfiguracoesView';
import AdvancedTrackingView from './components/AdvancedTrackingView';
import NewAppointmentModal from './components/NewAppointmentModal';
import { User, Barber, Service, Appointment, barbers as initialBarbers, services as initialServices, appointments as initialAppointments, clients as initialClients } from './components/data';

const App: React.FC = () => {
    const [activeView, setActiveView] = useState('Dashboard');
    const [isNewAppointmentModalOpen, setIsNewAppointmentModalOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    
    // Lifted state
    const [barbersList, setBarbersList] = useState<Barber[]>(initialBarbers);
    const [servicesList, setServicesList] = useState<Service[]>(initialServices);
    const [appointmentsList, setAppointmentsList] = useState<Appointment[]>(initialAppointments);
    const [clientsList, setClientsList] = useState<User[]>(initialClients);

    // For this admin demo, we'll just assume the owner is logged in.
    const [currentUser, setCurrentUser] = useState<User>(clientsList[0]);

    const handleAddBarber = (newBarber: Barber) => {
        setBarbersList(prevBarbers => [...prevBarbers, newBarber]);
    };

    const handleAddService = (newService: Service) => {
        setServicesList(prevServices => [...prevServices, newService]);
    };

    const handleNewAppointmentClick = () => {
        setIsNewAppointmentModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsNewAppointmentModalOpen(false);
    };
    
    const handleLogout = () => {
        // In a real app, this would clear tokens and redirect to a login page.
        // For now, we can just log to console.
        console.log("User logged out");
        // Here you would set a state to show a login screen.
    };

    const renderView = () => {
        switch (activeView) {
            case 'Dashboard':
                return <DashboardView appointments={appointmentsList} barbers={barbersList} services={servicesList} />;
            case 'Agenda':
                return <AgendaView appointments={appointmentsList} barbers={barbersList} />;
            case 'Barbeiros':
                return <BarbeirosView barbers={barbersList} onAddBarber={handleAddBarber} />;
            case 'Serviços':
                return <ServicosView services={servicesList} onAddService={handleAddService} />;
            case 'Clientes':
                return <ClientesView clients={clientsList} appointments={appointmentsList} />;
            case 'Relatórios':
                return <RelatoriosView 
                            appointments={appointmentsList}
                            clients={clientsList}
                            barbers={barbersList}
                            services={servicesList}
                        />;
            case 'Configurações':
                return <ConfiguracoesView />;
            case 'Trackeamento Avançado':
                return <AdvancedTrackingView />;
            default:
                return <DashboardView appointments={appointmentsList} barbers={barbersList} services={servicesList} />;
        }
    };

    return (
        <div className="flex h-screen bg-brand-gray font-sans text-brand-dark-300">
            <Sidebar
                activeView={activeView}
                setActiveView={setActiveView}
                onNewAppointmentClick={handleNewAppointmentClick}
                onLogout={handleLogout}
                user={currentUser}
                isMobileMenuOpen={isMobileMenuOpen}
                onCloseMobileMenu={() => setIsMobileMenuOpen(false)}
            />
            <div className="flex-1 flex flex-col overflow-hidden">
                <TopBar 
                    title={activeView}
                    onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                />
                <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 md:p-8">
                    {renderView()}
                </main>
            </div>
            <NewAppointmentModal 
                isOpen={isNewAppointmentModalOpen} 
                onClose={handleCloseModal} 
                barbers={barbersList}
                services={servicesList}
            />
        </div>
    );
};

export default App;
