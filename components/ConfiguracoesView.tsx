import React, { useState, useRef, ChangeEvent } from 'react';
import { UploadIcon, CheckCircleIcon } from '../constants';

interface ShopData {
    name: string;
    address: string;
    whatsapp: string;
}

interface OperatingHour {
    day: string;
    openTime: string;
    closeTime: string;
    isOpen: boolean;
}

interface ProfileData {
    email: string;
    newPassword?: string;
}

const initialHours: OperatingHour[] = [
    { day: 'Segunda-feira', openTime: '', closeTime: '', isOpen: false },
    { day: 'Terça-feira', openTime: '09:00', closeTime: '19:00', isOpen: true },
    { day: 'Quarta-feira', openTime: '09:00', closeTime: '19:00', isOpen: true },
    { day: 'Quinta-feira', openTime: '09:00', closeTime: '19:00', isOpen: true },
    { day: 'Sexta-feira', openTime: '09:00', closeTime: '19:00', isOpen: true },
    { day: 'Sábado', openTime: '', closeTime: '', isOpen: false },
    { day: 'Domingo', openTime: '', closeTime: '', isOpen: false },
];

const ConfiguracoesView: React.FC = () => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [saveSuccess, setSaveSuccess] = useState(false);

    const [shopData, setShopData] = useState<ShopData>({
        name: 'BarberPro Exemplo',
        address: 'Rua das Tesouras, 123, Centro',
        whatsapp: '(11) 99999-8888',
    });
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [operatingHours, setOperatingHours] = useState<OperatingHour[]>(initialHours);
    const [profileData, setProfileData] = useState<ProfileData>({
        email: 'carlos.silva@barberpro.com',
        newPassword: '',
    });

    const handleDataChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setShopData(prev => ({ ...prev, [name]: value }));
    };

    const handleProfileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setProfileData(prev => ({ ...prev, [name]: value }));
    }

    const handleLogoClick = () => {
        fileInputRef.current?.click();
    };

    const handleLogoChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleHoursChange = (index: number, field: keyof OperatingHour, value: string | boolean) => {
        const newHours = [...operatingHours];
        const day = newHours[index];
    
        // Using a type guard to satisfy TypeScript
        if (typeof value === 'string' && (field === 'openTime' || field === 'closeTime')) {
            day[field] = value;
        } else if (typeof value === 'boolean' && field === 'isOpen') {
            day[field] = value;
             // If toggling off, clear the times
            if (!value) {
                day.openTime = '';
                day.closeTime = '';
            }
        }
    
        setOperatingHours(newHours);
    };

    const handleSaveChanges = (e: React.FormEvent) => {
        e.preventDefault();
        // Here you would typically make an API call to save the data
        console.log("Saving changes:", { shopData, logoPreview, operatingHours, profileData });
        setSaveSuccess(true);
        setTimeout(() => {
            setSaveSuccess(false);
        }, 3000);
    };

    return (
        <form onSubmit={handleSaveChanges} className="space-y-8 max-w-4xl mx-auto">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold text-brand-dark">Configurações</h2>
                 <div className="flex items-center space-x-4">
                    {saveSuccess && (
                        <div className="flex items-center text-green-600 transition-opacity duration-300 animate-fade-in-down">
                            <CheckCircleIcon className="w-5 h-5 mr-2" />
                            <span className="text-sm font-semibold">Salvo!</span>
                        </div>
                    )}
                    <button type="submit" className="bg-brand-yellow hover:bg-brand-yellow-dark text-gray-800 font-bold py-2 px-6 rounded-lg shadow transition-transform transform hover:scale-105">
                        Salvar Alterações
                    </button>
                </div>
            </div>

            {/* Dados da Barbearia */}
            <div className="bg-white p-8 rounded-lg shadow-md">
                <h3 className="text-xl font-bold mb-6 border-b pb-4">Dados da Barbearia</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-2 space-y-4">
                        <div>
                            <label className="form-label" htmlFor="name">Nome da Barbearia</label>
                            <input type="text" id="name" name="name" className="form-input" value={shopData.name} onChange={handleDataChange} />
                        </div>
                         <div>
                            <label className="form-label" htmlFor="address">Endereço</label>
                            <input type="text" id="address" name="address" className="form-input" value={shopData.address} onChange={handleDataChange} />
                        </div>
                        <div>
                            <label className="form-label" htmlFor="whatsapp">WhatsApp de Contato</label>
                            <input type="text" id="whatsapp" name="whatsapp" className="form-input" value={shopData.whatsapp} onChange={handleDataChange} />
                        </div>
                    </div>
                    <div className="text-center">
                        <label className="form-label">Logotipo</label>
                        <input
                            type="file"
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleLogoChange}
                            accept="image/png, image/jpeg"
                        />
                        <div 
                            onClick={handleLogoClick}
                            className="mt-1 flex justify-center items-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md cursor-pointer hover:border-brand-yellow h-40"
                        >
                            {logoPreview ? (
                                <img src={logoPreview} alt="Preview do logo" className="h-full object-contain" />
                            ) : (
                                <div className="space-y-1 text-center">
                                    <UploadIcon className="mx-auto h-12 w-12 text-gray-400" />
                                    <p className="text-xs text-gray-500">PNG, JPG até 10MB</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Horário de Funcionamento */}
            <div className="bg-white p-8 rounded-lg shadow-md">
                <h3 className="text-xl font-bold mb-6 border-b pb-4">Horário de Funcionamento</h3>
                <div className="space-y-4">
                    {operatingHours.map((hour, index) => (
                        <div key={hour.day} className="grid grid-cols-3 gap-4 items-center">
                            <label className="font-medium text-gray-700">{hour.day}</label>
                            <div className="col-span-2 flex items-center space-x-2">
                                <input 
                                    type="time" 
                                    className="form-input w-full" 
                                    value={hour.openTime}
                                    onChange={(e) => handleHoursChange(index, 'openTime', e.target.value)}
                                    disabled={!hour.isOpen}
                                />
                                <span>até</span>
                                <input 
                                    type="time" 
                                    className="form-input w-full"
                                    value={hour.closeTime}
                                    onChange={(e) => handleHoursChange(index, 'closeTime', e.target.value)}
                                    disabled={!hour.isOpen}
                                />
                                <label className="flex items-center space-x-2 text-sm">
                                    <input 
                                        type="checkbox" 
                                        className="form-checkbox"
                                        checked={hour.isOpen}
                                        onChange={(e) => handleHoursChange(index, 'isOpen', e.target.checked)}
                                    />
                                    <span>Aberto</span>
                                </label>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
             {/* Perfil */}
            <div className="bg-white p-8 rounded-lg shadow-md">
                <h3 className="text-xl font-bold mb-6 border-b pb-4">Seu Perfil</h3>
                <div className="space-y-4">
                     <div>
                        <label className="form-label" htmlFor="email">E-mail de Acesso</label>
                        <input type="email" id="email" name="email" className="form-input" value={profileData.email} onChange={handleProfileChange} />
                    </div>
                     <div>
                        <label className="form-label" htmlFor="newPassword">Nova Senha</label>
                        <input type="password" id="newPassword" name="newPassword" placeholder="Deixe em branco para não alterar" className="form-input" value={profileData.newPassword} onChange={handleProfileChange} />
                    </div>
                </div>
            </div>

        </form>
    );
};

export default ConfiguracoesView;
