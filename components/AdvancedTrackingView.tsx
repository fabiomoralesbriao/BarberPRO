
import React, { useState, useEffect } from 'react';
import { GoogleIcon, MetaIcon, InfoIcon, LinkIcon, CheckCircleIcon, RelatoriosIcon, CheckIcon, HistoryIcon } from '../constants';

// --- Helper Components ---

const IntegrationCard: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
    <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-200">
        <div className="flex items-center border-b border-gray-200 pb-4 mb-6">
            {icon}
            <h2 className="text-xl font-bold text-brand-dark ml-4">{title}</h2>
        </div>
        <div className="space-y-8">{children}</div>
    </div>
);

const StatusIndicator: React.FC<{ status: 'active' | 'inactive' | 'error'; text: string; details?: string }> = ({ status, text, details }) => {
    const statusConfig = {
        active: { color: 'bg-green-500', text: 'Ativo' },
        inactive: { color: 'bg-gray-400', text: 'Inativo' },
        error: { color: 'bg-red-500', text: 'Erro' },
    };
    return (
        <div className="flex items-center space-x-2">
            <span className={`h-3 w-3 rounded-full ${statusConfig[status].color} flex-shrink-0`} aria-hidden="true"></span>
            <div>
                <span className="text-sm font-medium text-gray-700">{text} - <span className="font-semibold">{statusConfig[status].text}</span></span>
                {details && <p className="text-xs text-brand-text">{details}</p>}
            </div>
        </div>
    );
};

const ToggleSwitch: React.FC<{ enabled: boolean; onChange: (enabled: boolean) => void }> = ({ enabled, onChange }) => (
  <button
    type="button"
    className={`${enabled ? 'bg-brand-yellow' : 'bg-gray-200'} relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-yellow focus:ring-offset-2`}
    role="switch"
    aria-checked={enabled}
    onClick={() => onChange(!enabled)}
  >
    <span
      aria-hidden="true"
      className={`${enabled ? 'translate-x-5' : 'translate-x-0'} pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
    />
  </button>
);

const initialIntegrationsState = {
    gaId: '',
    isGaConnected: false,
    gadsId: '',
    gadsLabel: '',
    pixelId: '',
    capiToken: '',
    isCapiEnabled: false,
    testEventCode: '',
};

const AdvancedTrackingView: React.FC = () => {
    // --- State Management ---
    const [integrations, setIntegrations] = useState(initialIntegrationsState);
    const [liveIntegrations, setLiveIntegrations] = useState(initialIntegrationsState);
    const [saveSuccess, setSaveSuccess] = useState(false);

    const [events, setEvents] = useState({
        'Agendamento Iniciado': { google: true, meta: true },
        'Agendamento Confirmado': { google: true, meta: true },
        'Novo Cliente Criado': { google: true, meta: false },
        'Login Efetuado': { google: false, meta: false },
        'Cancelamento de Agendamento': { google: true, meta: true },
    });

    const mockEventsLog = [
        { id: 1, date: '2024-10-28 10:05:14', event: 'Agendamento Confirmado', dest: 'Meta, Google', status: 'Success' },
        { id: 2, date: '2024-10-28 10:02:30', event: 'Agendamento Iniciado', dest: 'Meta', status: 'Success' },
        { id: 3, date: '2024-10-27 18:45:01', event: 'Novo Cliente Criado', dest: 'Google', status: 'Success' },
        { id: 4, date: '2024-10-27 15:20:11', event: 'Agendamento Confirmado', dest: 'Meta', status: 'Failed' },
        { id: 5, date: '2024-10-27 14:10:00', event: 'Login Efetuado', dest: 'N/A', status: 'Success' },
    ];

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setIntegrations(prev => ({ ...prev, [name]: value }));
    };
    
    const handleToggleChange = (name: keyof typeof integrations, value: boolean) => {
        setIntegrations(prev => ({ ...prev, [name]: value }));
    };

    const handleEventToggle = (eventName: string, platform: 'google' | 'meta') => {
        setEvents(prev => ({
            ...prev,
            [eventName]: {
                ...prev[eventName as keyof typeof events],
                [platform]: !prev[eventName as keyof typeof events][platform]
            }
        }));
    };
    
    const handleConnectGoogle = () => {
        const connectedState = { ...integrations, isGaConnected: true, gaId: 'G-ABC123XYZ' };
        setIntegrations(connectedState);
        setLiveIntegrations(connectedState); // Simulate immediate save on OAuth
    };

    const handleDisconnectGoogle = () => {
        const disconnectedState = { ...integrations, isGaConnected: false, gaId: '' };
        setIntegrations(disconnectedState);
        setLiveIntegrations(disconnectedState);
    };

    const handleSaveChanges = () => {
        setLiveIntegrations(integrations);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
    };

    const handleTestConnection = (platform: 'ga' | 'gads' | 'pixel' | 'capi') => {
        let message = 'Conexão testada com sucesso! (Simulado)';
        let hasError = false;

        switch(platform) {
            case 'ga':
                if (!liveIntegrations.isGaConnected && !liveIntegrations.gaId) {
                    message = 'Erro: Conecte sua conta ou insira um Measurement ID para testar.';
                    hasError = true;
                }
                break;
            case 'pixel':
                if (!liveIntegrations.pixelId) {
                    message = 'Erro: Insira um Pixel ID para testar a conexão.';
                    hasError = true;
                }
                break;
            // Add other platform checks if needed
        }
        alert(message);
    };
    
    const isPixelActive = !!liveIntegrations.pixelId;
    const isCapiActive = liveIntegrations.isCapiEnabled && !!liveIntegrations.capiToken;

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-brand-dark">Trackeamento Avançado</h1>
                <p className="text-brand-text mt-1">Monitore e configure integrações com ferramentas de mensuração.</p>
            </div>

            {/* Google */}
            <IntegrationCard icon={<GoogleIcon className="w-8 h-8"/>} title="Google">
                {/* GA4 */}
                <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-bold text-lg text-gray-800 mb-4">Google Analytics (GA4)</h3>
                    {liveIntegrations.isGaConnected ? (
                        <div className="space-y-3">
                           <StatusIndicator status="active" text="Conectado via OAuth" />
                           <p className="text-sm font-semibold">Measurement ID: <span className="font-mono bg-gray-200 px-2 py-1 rounded">{liveIntegrations.gaId}</span></p>
                           <button onClick={handleDisconnectGoogle} className="text-sm font-semibold text-red-600 hover:underline">Desconectar</button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <button onClick={handleConnectGoogle} className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition">Conectar Conta Google</button>
                            <div className="flex items-center text-gray-500"><div className="flex-grow border-t border-gray-300"></div><span className="mx-4 flex-shrink text-sm">OU</span><div className="flex-grow border-t border-gray-300"></div></div>
                            <div>
                                <label htmlFor="ga-id" className="form-label">Inserir Measurement ID Manualmente</label>
                                <input id="gaId" name="gaId" type="text" value={integrations.gaId} onChange={handleInputChange} placeholder="G-XXXXXXXXXX" className="form-input mt-1" />
                            </div>
                        </div>
                    )}
                </div>
                {/* Google Ads */}
                <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-bold text-lg text-gray-800 mb-2">Google Ads</h3>
                    <p className="text-sm text-brand-text mb-4">Vincule eventos de conversão para medir a eficácia dos seus anúncios.</p>
                     <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="gadsId" className="form-label">Conversion ID</label>
                            <input id="gadsId" name="gadsId" type="text" value={integrations.gadsId} onChange={handleInputChange} placeholder="AW-XXXXXXXXX" className="form-input mt-1" />
                        </div>
                        <div>
                            <label htmlFor="gadsLabel" className="form-label">Conversion Label</label>
                            <input id="gadsLabel" name="gadsLabel" type="text" value={integrations.gadsLabel} onChange={handleInputChange} placeholder="XXXXXXXXXXXXXXXXXXX" className="form-input mt-1" />
                        </div>
                    </div>
                </div>
            </IntegrationCard>

            {/* Meta */}
            <IntegrationCard icon={<MetaIcon className="w-8 h-8 text-blue-600"/>} title="Meta (Facebook/Instagram)">
                {/* Pixel */}
                <div className="bg-gray-50 p-4 rounded-lg">
                     <h3 className="font-bold text-lg text-gray-800 mb-4">Facebook Pixel</h3>
                     <div>
                        <label htmlFor="pixelId" className="form-label">Pixel ID</label>
                        <input id="pixelId" name="pixelId" type="text" value={integrations.pixelId} onChange={handleInputChange} placeholder="Cole seu Pixel ID aqui" className="form-input mt-1" />
                     </div>
                     <div className="mt-4">
                        <StatusIndicator 
                            status={isPixelActive ? 'active' : 'inactive'} 
                            text="Status do Pixel" 
                            details={`Último evento: ${isPixelActive ? 'há 5 minutos' : 'nunca'}`}
                         />
                     </div>
                </div>
                {/* CAPI */}
                <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex justify-between items-start">
                        <div>
                             <h3 className="font-bold text-lg text-gray-800 mb-2">Meta Conversion API (CAPI)</h3>
                             <p className="text-sm text-brand-text mb-4">Envie eventos do servidor para mais precisão e para contornar bloqueadores de anúncio.</p>
                        </div>
                        <ToggleSwitch enabled={integrations.isCapiEnabled} onChange={(val) => handleToggleChange('isCapiEnabled', val)} />
                    </div>
                    <StatusIndicator status={isCapiActive ? 'active' : 'inactive'} text="Status da CAPI" />
                     {integrations.isCapiEnabled && <div className="space-y-4 pt-4 border-t mt-4 animate-fade-in-down">
                        <div>
                            <label htmlFor="capiToken" className="form-label">Access Token</label>
                            <input id="capiToken" name="capiToken" type="password" value={integrations.capiToken} onChange={handleInputChange} placeholder="EAAD..." className="form-input mt-1" />
                        </div>
                         <div>
                            <label htmlFor="testEventCode" className="form-label">Código de Evento de Teste (Opcional)</label>
                            <div className="flex space-x-2">
                                <input id="testEventCode" name="testEventCode" type="text" value={integrations.testEventCode} onChange={handleInputChange} placeholder="TESTXXXXX" className="form-input mt-1 flex-grow" />
                                <button onClick={() => window.open(`https://www.facebook.com/events_manager2/list/pixel/${liveIntegrations.pixelId}/test_events`, '_blank')} disabled={!liveIntegrations.pixelId} className="self-end px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed">Abrir Testador</button>
                            </div>
                        </div>
                     </div>}
                </div>
            </IntegrationCard>

            {/* System Events */}
             <IntegrationCard icon={<RelatoriosIcon className="w-8 h-8 text-purple-500" />} title="Eventos Customizados do Sistema">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b">
                                <th className="text-left font-semibold py-2 px-2">Evento do Sistema</th>
                                <th className="text-center font-semibold py-2 px-2">Enviar para Google</th>
                                <th className="text-center font-semibold py-2 px-2">Enviar para Meta</th>
                            </tr>
                        </thead>
                        <tbody>
                            {Object.entries(events).map(([name, platforms]) => (
                                <tr key={name} className="border-b last:border-0 hover:bg-gray-50">
                                    <td className="py-3 px-2 font-medium text-gray-800">{name}</td>
                                    <td className="py-3 px-2 text-center"><ToggleSwitch enabled={platforms.google} onChange={(e) => handleEventToggle(name, 'google')} /></td>
                                    <td className="py-3 px-2 text-center"><ToggleSwitch enabled={platforms.meta} onChange={(e) => handleEventToggle(name, 'meta')} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </IntegrationCard>

            {/* Events Log */}
             <IntegrationCard icon={<HistoryIcon className="w-8 h-8 text-cyan-500" />} title="Log de Eventos Enviados (Últimos 30 dias)">
                <div className="overflow-x-auto max-h-64">
                    <table className="w-full text-sm">
                         <thead className="sticky top-0 bg-gray-50 z-10">
                            <tr className="border-b">
                                <th className="text-left font-semibold py-2 px-2">Data/Hora</th>
                                <th className="text-left font-semibold py-2 px-2">Evento</th>
                                <th className="text-left font-semibold py-2 px-2">Destino</th>
                                <th className="text-center font-semibold py-2 px-2">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                             {mockEventsLog.map((log) => (
                                <tr key={log.id} className="hover:bg-gray-50">
                                    <td className="py-2 px-2 text-gray-600 font-mono text-xs">{log.date}</td>
                                    <td className="py-2 px-2 font-medium text-gray-800">{log.event}</td>
                                    <td className="py-2 px-2 text-gray-600">{log.dest}</td>
                                    <td className="py-2 px-2 text-center">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${log.status === 'Success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {log.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </IntegrationCard>

            {/* Action Buttons */}
            <div className="flex justify-end items-center space-x-4 pt-4 border-t sticky bottom-0 bg-brand-gray py-4 -mx-8 px-8">
                <button 
                    onClick={() => handleTestConnection('ga')}
                    className="flex items-center px-4 py-2 text-sm font-medium text-brand-dark bg-gray-200 rounded-lg hover:bg-gray-300 transition">
                    <LinkIcon className="w-4 h-4 mr-2" />
                    Testar Conexões
                </button>
                <div className="relative">
                    <button onClick={handleSaveChanges} className="flex items-center px-6 py-2 text-sm font-bold text-white bg-green-500 rounded-lg hover:bg-green-600 transition shadow-md">
                        <CheckIcon className="w-4 h-4 mr-2" />
                        Salvar Alterações
                    </button>
                    {saveSuccess && <span className="absolute -top-8 right-0 bg-brand-dark text-white text-xs font-bold px-3 py-1 rounded-full animate-fade-in-down">Salvo com sucesso!</span>}
                </div>
            </div>
        </div>
    );
};

export default AdvancedTrackingView;
