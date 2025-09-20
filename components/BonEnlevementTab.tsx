import React, { useState, useMemo } from 'react';
import { Reservation, Need, StockItem, User, BonEnlevement, BonEnlevementStatus, BonEnlevementEtat } from '../types';
import Modal from './common/Modal';
import CheckCircleIcon from './icons/CheckCircleIcon';
import XCircleIcon from './icons/XCircleIcon';
import PrinterIcon from './icons/PrinterIcon';
import AlertTriangleIcon from './icons/AlertTriangleIcon';

interface BonEnlevementTabProps {
    currentUser: User;
    reservations: Reservation[];
    needs: Need[];
    stock: StockItem[];
    bonsEnlevement: BonEnlevement[];
    onCreateBonEnlevement: (reservationId: string, besoinReelDemande: number) => void;
    onValidateBonEnlevement: (bonId: string) => void;
    onRejectBonEnlevement: (bonId: string) => void;
}

const BonEnlevementTab: React.FC<BonEnlevementTabProps> = ({ currentUser, reservations, needs, stock, bonsEnlevement, onCreateBonEnlevement, onValidateBonEnlevement, onRejectBonEnlevement }) => {
    
    const [creationModalOpen, setCreationModalOpen] = useState(false);
    const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
    const [besoinReel, setBesoinReel] = useState('');

    const eligibleReservations = useMemo(() => {
        return reservations.filter(res => {
            const need = needs.find(n => n.id === res.needId);
            return res.etat === 'Réservé' && !res.bonEnlevementId && need?.osPsol && need?.osRbch;
        });
    }, [reservations, needs]);

    const handleOpenCreationModal = (reservation: Reservation) => {
        setSelectedReservation(reservation);
        setBesoinReel(String(reservation.totalReserve));
        setCreationModalOpen(true);
    };

    const handleCloseCreationModal = () => {
        setCreationModalOpen(false);
        setSelectedReservation(null);
        setBesoinReel('');
    };
    
    const handleCreateBon = () => {
        if (selectedReservation && besoinReel && parseInt(besoinReel) > 0) {
            onCreateBonEnlevement(selectedReservation.id, parseInt(besoinReel));
            handleCloseCreationModal();
        }
    };

    const getStatusCellStyle = (status: BonEnlevementStatus) => {
        switch (status) {
            case BonEnlevementStatus.VALIDATED: return 'bg-green-100 text-green-800';
            case BonEnlevementStatus.PENDING_VALIDATION: return 'bg-yellow-100 text-yellow-800';
            case BonEnlevementStatus.REJECTED: return 'bg-red-100 text-red-800';
            default: return 'bg-slate-100 text-slate-800';
        }
    };

    const getEtatCellStyle = (etat: BonEnlevementEtat) => {
        switch (etat) {
            case BonEnlevementEtat.SATISFIED: return 'bg-green-100 text-green-800';
            case BonEnlevementEtat.PARTIALLY_SATISFIED: return 'bg-blue-100 text-blue-800';
            case BonEnlevementEtat.NOT_SATISFIED: return 'bg-slate-100 text-slate-800';
            default: return 'bg-slate-100 text-slate-800';
        }
    };

    const isBlockedForTooLong = (bon: BonEnlevement) => {
        if (!bon.dateValidation || bon.etat !== BonEnlevementEtat.NOT_SATISFIED) return false;
        const twoMonthsInMillis = 2 * 30 * 24 * 60 * 60 * 1000;
        return new Date().getTime() - new Date(bon.dateValidation).getTime() > twoMonthsInMillis;
    };

    const handlePrint = (bon: BonEnlevement) => {
        const need = needs.find(n => n.id === bon.needId);
        if (!need) return;

        const sourceDranefs = [...new Set(bon.sources.map(source => {
            const stockItem = stock.find(s => s.id === source.stockItemId);
            return stockItem?.dranef;
        }).filter(Boolean))].join(', ');

        const printWindow = window.open('', '_blank');
        if (printWindow) {
            const content = `
                <html>
                <head>
                    <title>Bon d'Enlèvement ${bon.numBonEnlevement}</title>
                    <script src="https://cdn.tailwindcss.com"></script>
                    <style>
                        body { font-family: 'Times New Roman', Times, serif; }
                        .print-row { display: flex; justify-content: space-between; align-items: center; padding-top: 0.5rem; padding-bottom: 0.5rem; border-bottom: 1px solid #e5e7eb; }
                        .print-row span { color: #4b5563; }
                        .print-row strong { text-align: right; font-weight: 600; color: #1f2937;}
                        @media print {
                            body { -webkit-print-color-adjust: exact; }
                            .no-print { display: none; }
                            @page {
                               margin: 0;
                            }
                            body {
                               padding: 2rem;
                            }
                        }
                    </style>
                </head>
                <body class="font-serif">
                    <div class="max-w-4xl mx-auto bg-white p-1 flex flex-col min-h-screen">
                        <!-- Header -->
                        <header>
                            <div class="flex justify-between items-start">
                                 <div class="text-sm w-1/4">
                                    <p class="font-bold">N°: ${bon.numBonEnlevement}</p>
                                </div>
                                <div class="text-center w-1/2 -mt-4">
                                    <img src="https://i.imgur.com/GCIk21s.png" alt="Logo ANEF" class="h-28 mx-auto"/>
                                    <p class="text-sm">الوكالة الوطنية للمياه والغابات</p>
                                    <p class="text-xs font-bold">AGENCE NATIONALE DES EAUX ET FORETS</p>
                                </div>
                                <div class="text-sm w-1/4 text-right">
                                    <p>Rabat, le ${new Date(bon.dateValidation || bon.dateCreation).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <div class="relative mt-2">
                                 <hr class="border-t-2 border-gray-300"/>
                                 <hr class="border-t-4" style="border-color: #006A4E; width: 30%; position: absolute; right: 0; top: -2px;"/>
                            </div>
                        </header>
    
                        <!-- Main Content -->
                        <main class="flex-grow pt-10">
                             <div class="text-center mb-8">
                                <h1 class="text-3xl font-bold text-gray-800 underline">Bon d'Enlèvement</h1>
                            </div>
                            
                            <div class="mb-8">
                                <h2 class="text-xl font-bold bg-gray-100 p-3 rounded-t-lg text-gray-700 border">Origine-pépinière</h2>
                                <div class="border-l border-r border-b p-4 space-y-2">
                                    <div class="print-row"><span>DRANEF</span><strong>${sourceDranefs || 'N/A'}</strong></div>
                                    <div class="print-row"><span>N° du bon d’enlèvement</span><strong>${bon.numBonEnlevement}</strong></div>
                                    <div class="print-row"><span>Pépinière d’enlèvement</span><strong>${bon.sources.map(s => s.pepiniere).join(', ')}</strong></div>
                                    <div class="print-row"><span>N° de marché de fourniture de plants</span><strong>${bon.sources.map(s => s.numMarcheFourniture).join(', ')}</strong></div>
                                    <div class="print-row"><span>Date d’enlèvement</span><strong>${bon.dateEnlevement ? new Date(bon.dateEnlevement).toLocaleDateString() : '____ / ____ / ______'}</strong></div>
                                    <div class="print-row"><span>Observations</span><strong>${bon.observations || 'N/A'}</strong></div>
                                </div>
                            </div>
    
                            <div class="mb-12">
                                <h2 class="text-xl font-bold bg-gray-100 p-3 rounded-t-lg text-gray-700 border">Destination-périmètre</h2>
                                <div class="border-l border-r border-b p-4 space-y-2">
                                    <div class="print-row"><span>DRANEF de destination</span><strong>${need.dranef}</strong></div>
                                    <div class="print-row"><span>Périmètre de destination</span><strong>${need.nomPerimetre}</strong></div>
                                    <div class="print-row"><span>N° de marché de plantation</span><strong>${need.numMarche}</strong></div>
                                    <div class="print-row"><span>Titulaire du marché de plantation</span><strong>${need.titulaireMarchePlantation}</strong></div>
                                    <div class="print-row"><span>Espèce (s)</span><strong>${need.essence}</strong></div>
                                    <div class="print-row"><span>Nombre de plants (par espèce)</span><strong>${bon.besoinReelDemande.toLocaleString()}</strong></div>
                                    <div class="print-row"><span>Conteneur d'élevage (sachet/portoir)</span><strong>${need.conteneurElevage}</strong></div>
                                    <div class="print-row"><span>Identifiant du stock</span><strong>${bon.sources.map(s => s.stockId).join(', ')}</strong></div>
                                </div>
                            </div>
                            
                            <div class="pt-24 grid grid-cols-2 gap-16 text-center text-sm text-gray-600">
                                <div>
                                    <div class="border-t-2 border-gray-400 border-dashed pt-2">Signature (DRANEF Origine)</div>
                                </div>
                                <div>
                                    <div class="border-t-2 border-gray-400 border-dashed pt-2">Signature (DRANEF Destination)</div>
                                </div>
                            </div>
                        </main>
    
                        <!-- Footer -->
                        <footer class="text-xs mt-auto">
                            <div class="relative mb-2">
                                <hr class="border-t-4" style="border-color: #006A4E;"/>
                            </div>
                            <div class="flex justify-between items-center">
                                <div class="text-left space-y-1">
                                    <p class="font-bold">www.eauxetforets.gov.ma</p>
                                    <div class="flex space-x-4">
                                        <div>
                                            <p>+212 5 37 76 00 38</p>
                                            <p>+212 5 37 66 06 52</p>
                                        </div>
                                        <div>
                                            <p>+212 5 37 76 53 78</p>
                                            <p>+212 5 37 76 00 41</p>
                                        </div>
                                    </div>
                                </div>
                                <div class="text-center">
                                    <p>+212 5 37 76 84 96</p>
                                    <p>Quartier administratif, BP 605 - Rabat Chellah - Maroc</p>
                                </div>
                                <div class="text-right">
                                    <img src="https://i.imgur.com/wUGDi2I.png" alt="Forêts du Maroc 2020-2030" class="h-14"/>
                                </div>
                            </div>
                        </footer>
                    </div>
                    <script>
                        window.onload = function() {
                            window.print();
                            window.onafterprint = function() { window.close(); }
                        }
                    </script>
                </body>
                </html>
            `;
            printWindow.document.write(content);
            printWindow.document.close();
        }
    };


    return (
        <div className="space-y-8">
            <div className="bg-white p-6 rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold text-slate-700 mb-2">1. Créer un Bon d'Enlèvement à partir d'une Réservation</h2>
                <p className="text-sm text-slate-500 mb-4">Liste des périmètres avec une réservation de stock et pour lesquels les ordres de service de préparation du sol ET de rebouchage ont été émis. La création du bon confirmera définitivement la réservation et déduira les plants du stock.</p>
                <div className="overflow-x-auto border rounded-lg">
                    <table className="w-full text-sm text-left text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-100">
                            <tr>
                                <th scope="col" className="px-4 py-3">Périmètre</th>
                                <th scope="col" className="px-4 py-3">DPANEF</th>
                                <th scope="col" className="px-4 py-3">Espèce</th>
                                <th scope="col" className="px-4 py-3 text-right">Quantité Réservée</th>
                                <th scope="col" className="px-4 py-3 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {eligibleReservations.map(res => {
                                return (
                                    <tr key={res.id} className="bg-white border-b hover:bg-slate-50">
                                        <td className="px-4 py-3 font-medium text-slate-900">{res.nomPerimetre}</td>
                                        <td className="px-4 py-3">{res.dpanef}</td>
                                        <td className="px-4 py-3">{res.espece}</td>
                                        <td className="px-4 py-3 text-right font-semibold">{res.totalReserve.toLocaleString()}</td>
                                        <td className="px-4 py-3 text-center">
                                            <button onClick={() => handleOpenCreationModal(res)} className="px-3 py-1 text-xs font-medium text-emerald-700 bg-emerald-100 rounded-md hover:bg-emerald-200">
                                                Créer le Bon
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            {eligibleReservations.length === 0 && (
                                <tr><td colSpan={5} className="text-center py-8 text-slate-500">Aucun périmètre éligible pour la création d'un bon d'enlèvement.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold text-slate-700 mb-4">2. Suivi des Bons d'Enlèvement</h2>
                 <div className="overflow-x-auto border rounded-lg">
                    <table className="w-full text-sm text-left text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-100">
                            <tr>
                                <th className="px-2 py-3">N° Bon</th>
                                <th className="px-2 py-3">Périmètre</th>
                                <th className="px-2 py-3 text-right">Qté Demandée</th>
                                <th className="px-2 py-3 text-right">Qté Sortie</th>
                                <th className="px-2 py-3">Statut</th>
                                <th className="px-2 py-3">État</th>
                                <th className="px-2 py-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bonsEnlevement.map(bon => {
                                const need = needs.find(n => n.id === bon.needId);
                                const canValidate = currentUser.role === 'DRANEF' && bon.status === BonEnlevementStatus.PENDING_VALIDATION;
                                const canPrint = bon.status === BonEnlevementStatus.VALIDATED;
                                const isExpired = isBlockedForTooLong(bon);
                                return (
                                    <tr key={bon.id} className="bg-white border-b hover:bg-slate-50">
                                        <td className="px-2 py-3 font-mono text-xs">{bon.numBonEnlevement}</td>
                                        <td className="px-2 py-3 font-medium text-slate-900">{need?.nomPerimetre}</td>
                                        <td className="px-2 py-3 text-right font-semibold">{bon.besoinReelDemande.toLocaleString()}</td>
                                        <td className="px-2 py-3 text-right">{bon.quantiteSortie.toLocaleString()}</td>
                                        <td className="px-2 py-3">
                                            <div className="flex items-center space-x-1">
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusCellStyle(bon.status)}`}>{bon.status}</span>
                                                {isExpired && <span title="Ce bon est bloqué depuis plus de 2 mois sans sortie."><AlertTriangleIcon className="w-4 h-4 text-red-500"/></span>}
                                            </div>
                                        </td>
                                        <td className="px-2 py-3"><span className={`px-2 py-1 text-xs font-semibold rounded-full ${getEtatCellStyle(bon.etat)}`}>{bon.etat}</span></td>
                                        <td className="px-2 py-3">
                                            <div className="flex items-center justify-center space-x-1">
                                                {canValidate && <>
                                                    <button onClick={() => onValidateBonEnlevement(bon.id)} className="p-1 rounded-full text-green-600 hover:bg-green-100" title="Valider"><CheckCircleIcon className="w-5 h-5"/></button>
                                                    <button onClick={() => onRejectBonEnlevement(bon.id)} className="p-1 rounded-full text-red-600 hover:bg-red-100" title="Rejeter"><XCircleIcon className="w-5 h-5"/></button>
                                                </>}
                                                {canPrint && <button onClick={() => handlePrint(bon)} className="p-1 rounded-full text-slate-600 hover:bg-slate-100" title="Imprimer le Bon"><PrinterIcon className="w-5 h-5"/></button>}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                             {bonsEnlevement.length === 0 && (
                                <tr><td colSpan={7} className="text-center py-8 text-slate-500">Aucun bon d'enlèvement créé.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {selectedReservation && (
                <Modal isOpen={creationModalOpen} onClose={handleCloseCreationModal} title={`Créer Bon pour ${selectedReservation.nomPerimetre}`}>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Besoin en plants prévu (réservé)</label>
                            <input type="text" readOnly value={selectedReservation.totalReserve.toLocaleString()} className="mt-1 block w-full bg-slate-100 border-slate-300 rounded-md shadow-sm text-right font-semibold" />
                        </div>
                         <div>
                            <label htmlFor="besoin-reel" className="block text-sm font-medium text-slate-700">Besoin en plants réel (demandé)</label>
                            <input
                                id="besoin-reel"
                                type="number"
                                value={besoinReel}
                                onChange={e => setBesoinReel(e.target.value)}
                                min="1"
                                max={selectedReservation.totalReserve}
                                className="mt-1 block w-full border-slate-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500 text-right"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end pt-6 space-x-2">
                        <button onClick={handleCloseCreationModal} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300">Annuler</button>
                        <button onClick={handleCreateBon} className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700">Soumettre pour validation</button>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default BonEnlevementTab;