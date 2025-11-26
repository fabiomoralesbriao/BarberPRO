
export interface Appointment {
    id: number;
    date: string;
    client: string;
    barber: string;
    service: string;
    status: 'Pendente' | 'Concluído' | 'Cancelado';
}

export interface User {
    id: number;
    name: string;
    email: string;
    phone: string;
    avatar: string;
    visits: number;
    last_visit: string;
    dob?: string;
    gender?: string;
}

export interface Barber {
    id: number;
    name: string;
    email: string;
    commission: number;
    status: 'Ativo' | 'Inativo';
    google_connected: boolean;
    avatar: string;
}

export interface Service {
    id: number;
    name: string;
    description: string;
    duration: number;
    price: number;
}

export const barbers: Barber[] = [
    { id: 1, name: 'Carlos Santos', email: 'carlos.s@email.com', commission: 50, status: 'Ativo', google_connected: true, avatar: 'https://i.pravatar.cc/150?u=carlos' },
    { id: 2, name: 'Roberto Lima', email: 'roberto.l@email.com', commission: 45, status: 'Ativo', google_connected: false, avatar: 'https://i.pravatar.cc/150?u=roberto' },
    { id: 3, name: 'André Costa', email: 'andre.c@email.com', commission: 50, status: 'Ativo', google_connected: true, avatar: 'https://i.pravatar.cc/150?u=andre' },
    { id: 4, name: 'Lucas Ferreira', email: 'lucas.f@email.com', commission: 40, status: 'Inativo', google_connected: true, avatar: 'https://i.pravatar.cc/150?u=lucas' },
    { id: 5, name: 'Marcos Almeida', email: 'marcos.a@email.com', commission: 50, status: 'Ativo', google_connected: true, avatar: 'https://i.pravatar.cc/150?u=marcos' },
];

export const services: Service[] = [
    { id: 1, name: 'Corte Masculino', description: 'Corte social ou moderno com tesoura e máquina.', duration: 45, price: 50.00 },
    { id: 2, name: 'Barba Premium', description: 'Modelagem de barba com toalha quente e navalha.', duration: 30, price: 40.00 },
    { id: 3, name: 'Corte + Barba', description: 'Pacote completo de corte e barba.', duration: 75, price: 85.00 },
    { id: 4, name: 'Hidratação Capilar', description: 'Tratamento para fortalecer e dar brilho.', duration: 25, price: 30.00 },
    { id: 5, name: 'Pintura', description: 'Coloração profissional para cabelo ou barba.', duration: 60, price: 70.00 },
];

export const currentUser: User = { 
    id: 1, 
    name: 'João Silva', 
    email: 'joao.silva@email.com', 
    phone: '(11) 98765-4321',
    avatar: 'https://i.pravatar.cc/150?u=joao',
    visits: 12,
    last_visit: '25/10/2024',
};

export const clients: User[] = [
    currentUser,
    { id: 2, name: 'Pedro Oliveira', email: 'pedro.oliveira@email.com', phone: '(21) 91234-5678', visits: 8, last_visit: '28/10/2024', avatar: 'https://i.pravatar.cc/150?u=pedro' },
    { id: 3, name: 'Rafael Souza', email: 'rafael.souza@email.com', phone: '(31) 95555-4444', visits: 1, last_visit: '28/10/2024', avatar: 'https://i.pravatar.cc/150?u=rafael' },
    { id: 4, name: 'Gustavo Pereira', email: 'gustavo.p@email.com', phone: '(41) 94321-8765', visits: 2, last_visit: '05/09/2024', avatar: 'https://i.pravatar.cc/150?u=gustavo' },
];

const existingAppointments: Appointment[] = [
    // João Silva's appointments (12 total)
    { id: 1, date: '2024-11-15T10:00:00', client: 'João Silva', barber: 'Carlos Santos', service: 'Corte + Barba', status: 'Pendente' },
    { id: 2, date: '2024-10-25T14:00:00', client: 'João Silva', barber: 'André Costa', service: 'Barba Premium', status: 'Concluído' },
    { id: 3, date: '2024-09-05T11:00:00', client: 'João Silva', barber: 'Carlos Santos', service: 'Corte Masculino', status: 'Concluído' },
    { id: 4, date: '2024-08-10T16:30:00', client: 'João Silva', barber: 'Marcos Almeida', service: 'Corte Masculino', status: 'Cancelado' },
    { id: 5, date: '2024-07-22T09:00:00', client: 'João Silva', barber: 'Carlos Santos', service: 'Corte + Barba', status: 'Concluído' },
    { id: 6, date: '2024-06-18T18:00:00', client: 'João Silva', barber: 'André Costa', service: 'Hidratação Capilar', status: 'Concluído' },
    { id: 8, date: '2024-05-15T10:00:00', client: 'João Silva', barber: 'Roberto Lima', service: 'Corte Masculino', status: 'Concluído' },
    { id: 9, date: '2024-04-10T11:30:00', client: 'João Silva', barber: 'Carlos Santos', service: 'Corte + Barba', status: 'Concluído' },
    { id: 10, date: '2024-03-08T15:00:00', client: 'João Silva', barber: 'André Costa', service: 'Barba Premium', status: 'Concluído' },
    { id: 11, date: '2024-02-01T17:00:00', client: 'João Silva', barber: 'Marcos Almeida', service: 'Pintura', status: 'Concluído' },
    { id: 12, date: '2024-01-20T12:00:00', client: 'João Silva', barber: 'Carlos Santos', service: 'Corte Masculino', status: 'Concluído' },
    { id: 13, date: '2023-12-15T14:00:00', client: 'João Silva', barber: 'André Costa', service: 'Corte + Barba', status: 'Concluído' },

    // Pedro Oliveira's appointments (8 total)
    { id: 7, date: '2024-10-28T15:00:00', client: 'Pedro Oliveira', barber: 'Roberto Lima', service: 'Corte Masculino', status: 'Concluído' },
    { id: 14, date: '2024-10-15T16:00:00', client: 'Pedro Oliveira', barber: 'André Costa', service: 'Barba Premium', status: 'Concluído' },
    { id: 15, date: '2024-09-20T10:00:00', client: 'Pedro Oliveira', barber: 'Roberto Lima', service: 'Corte Masculino', status: 'Concluído' },
    { id: 16, date: '2024-08-18T11:00:00', client: 'Pedro Oliveira', barber: 'Carlos Santos', service: 'Corte Masculino', status: 'Concluído' },
    { id: 17, date: '2024-07-15T14:00:00', client: 'Pedro Oliveira', barber: 'Roberto Lima', service: 'Barba Premium', status: 'Concluído' },
    { id: 18, date: '2024-06-10T16:00:00', client: 'Pedro Oliveira', barber: 'Marcos Almeida', service: 'Corte + Barba', status: 'Concluído' },
    { id: 19, date: '2024-05-05T18:00:00', client: 'Pedro Oliveira', barber: 'André Costa', service: 'Corte Masculino', status: 'Concluído' },
    { id: 20, date: '2024-04-01T09:00:00', client: 'Pedro Oliveira', barber: 'Roberto Lima', service: 'Hidratação Capilar', status: 'Concluído' },

    // Rafael Souza's appointments (1 total)
    { id: 21, date: '2024-10-28T11:00:00', client: 'Rafael Souza', barber: 'Carlos Santos', service: 'Corte Masculino', status: 'Concluído' },

    // Gustavo Pereira's appointments (2 total)
    { id: 22, date: '2024-09-05T13:00:00', client: 'Gustavo Pereira', barber: 'Carlos Santos', service: 'Barba Premium', status: 'Concluído' },
    { id: 23, date: '2024-07-30T10:00:00', client: 'Gustavo Pereira', barber: 'André Costa', service: 'Corte Masculino', status: 'Concluído' },
];

// --- FAKE DATA GENERATION FOR REPORTS ---
const getRandomItem = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const getRandomDateIn2025 = (): Date => {
    const start = new Date(2025, 0, 1).getTime();
    const end = new Date(2025, 11, 31).getTime();
    const randomTime = start + Math.random() * (end - start);
    const randomDate = new Date(randomTime);
    
    // Set a random time between 8am and 7pm (19:00)
    const hour = 8 + Math.floor(Math.random() * 12); // 8-19
    const minute = Math.random() > 0.5 ? 30 : 0;
    randomDate.setHours(hour, minute, 0, 0);

    return randomDate;
};

const generatedAppointments: Appointment[] = [];
const activeBarbers = barbers.filter(b => b.status === 'Ativo');

for (let i = 0; i < 200; i++) {
    const randomClient = getRandomItem(clients);
    const randomBarber = getRandomItem(activeBarbers);
    const randomService = getRandomItem(services);
    const randomDate = getRandomDateIn2025();
    
    // Most should be 'Concluído' (90%), some 'Cancelado' (10%)
    const status: 'Concluído' | 'Cancelado' = Math.random() < 0.9 ? 'Concluído' : 'Cancelado';
    
    generatedAppointments.push({
        id: 100 + i, // Start IDs high to avoid collision with existing ones
        date: randomDate.toISOString(),
        client: randomClient.name,
        barber: randomBarber.name,
        service: randomService.name,
        status: status,
    });
}

// Combine the original appointments with the new generated ones
export const appointments: Appointment[] = [...existingAppointments, ...generatedAppointments];
