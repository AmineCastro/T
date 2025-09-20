import React, { useState, useMemo } from 'react';
import { BonEnlevement, BonSortie, User, BonSortieStatus, Need, StockItem } from '../types';
import Modal from './common/Modal';
import PrinterIcon from './icons/PrinterIcon';

interface BonSortieTabProps {
    currentUser: User;
    bonsEnlevement: BonEnlevement[];
    bonsSortie: BonSortie[];
    onCreateBonSortie: (bonEnlevementId: string, items: { stockItemId: string, quantite: number, provenance?: string }[], observations: string) => void;
    needs: Need[];
    stock: StockItem[];
}

const BonSortieTab: React.FC<BonSortieTabProps> = ({ currentUser, bonsEnlevement, bonsSortie, onCreateBonSortie, needs, stock }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedBE, setSelectedBE] = useState<BonEnlevement | null>(null);
    const [quantites, setQuantites] = useState<{ [stockItemId: string]: string }>({});
    const [provenances, setProvenances] = useState<{ [stockItemId: string]: string }>({});
    const [observations, setObservations] = useState('');
    const [error, setError] = useState('');

    const bonsEnlevementToProcess = useMemo(() => {
        return bonsEnlevement.filter(be => be.etat !== 'Satisfait');
    }, [bonsEnlevement]);

    const handleOpenModal = (be: BonEnlevement) => {
        setSelectedBE(be);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedBE(null);
        setQuantites({});
        setProvenances({});
        setObservations('');
        setError('');
    };

    const handleQuantityChange = (stockItemId: string, value: string, max: number) => {
        const numValue = value === '' ? 0 : parseInt(value, 10);
        if (!isNaN(numValue) && numValue >= 0) {
             setQuantites(prev => ({ ...prev, [stockItemId]: String(Math.min(numValue, max)) }));
        }
    };

    const handleProvenanceChange = (stockItemId: string, value: string) => {
        setProvenances(prev => ({ ...prev, [stockItemId]: value }));
    };

    const handleSubmit = () => {
        setError('');
        if (!selectedBE) return;

        const itemsToSortie = Object.entries(quantites)
            .map(([stockItemId, quantiteStr]) => ({
                stockItemId,
                quantite: parseInt(quantiteStr, 10) || 0,
                provenance: provenances[stockItemId] || undefined,
            }))
            .filter(item => item.quantite > 0);
        
        const totalQuantiteSaisie = itemsToSortie.reduce((sum, item) => sum + item.quantite, 0);
        const totalRestantSurBE = selectedBE.besoinReelDemande - selectedBE.quantiteSortie;

        if (totalQuantiteSaisie === 0) {
            setError('Veuillez entrer une quantité pour au moins une source.');
            return;
        }

        if (totalQuantiteSaisie > totalRestantSurBE) {
            setError(`La quantité totale (${totalQuantiteSaisie.toLocaleString()}) ne peut pas dépasser la quantité restante sur le bon d'enlèvement (${totalRestantSurBE.toLocaleString()}).`);
            return;
        }

        onCreateBonSortie(selectedBE.id, itemsToSortie, observations);
        handleCloseModal();
    };
    
    const getStatusCellStyle = (status: BonSortieStatus) => {
        switch (status) {
            case BonSortieStatus.CREATED: return 'bg-blue-100 text-blue-800';
            case BonSortieStatus.IN_TRANSIT: return 'bg-yellow-100 text-yellow-800';
            case BonSortieStatus.RECEIVED: return 'bg-green-100 text-green-800';
            default: return 'bg-slate-100 text-slate-800';
        }
    };
    
    const handlePrintBonSortie = (bonSortie: BonSortie) => {
        const bonEnlevement = bonsEnlevement.find(be => be.id === bonSortie.bonEnlevementId);
        if (!bonEnlevement) return;
        const need = needs.find(n => n.id === bonEnlevement.needId);
        if(!need) return;

        const itemsDetails = bonSortie.items.map(item => {
            const stockItem = stock.find(s => s.id === item.stockItemId);
            return `
                <tr class="border-b">
                    <td class="p-2">${item.espece}</td>
                    <td class="p-2">${need.conteneurElevage}</td>
                    <td class="p-2 font-mono text-xs">${stockItem?.numMarcheFourniture || 'N/A'}</td>
                    <td class="p-2">${item.provenance || 'N/A'}</td>
                    <td class="p-2 text-right font-semibold">${item.quantiteSortie.toLocaleString()}</td>
                    <td class="p-2 border-l-2"></td>
                </tr>
            `
        }).join('');

        const printWindow = window.open('', '_blank');
        if(printWindow) {
            const content = `
                <html>
                <head>
                    <title>Bon de Sortie ${bonSortie.numBonSortie}</title>
                    <script src="https://cdn.tailwindcss.com"></script>
                    <style>
                        body { font-family: 'Times New Roman', Times, serif; }
                        @media print {
                            body { -webkit-print-color-adjust: exact; }
                            .no-print { display: none; }
                            @page { margin: 0; }
                            body { padding: 2rem; }
                        }
                    </style>
                </head>
                <body class="font-serif">
                    <div class="max-w-4xl mx-auto bg-white p-1 flex flex-col min-h-screen">
                        <!-- Header -->
                        <header>
                            <div class="flex justify-between items-start">
                                <div class="text-sm w-1/4">
                                    <p class="font-bold">N°: ${bonSortie.numBonSortie}</p>
                                </div>
                                <div class="text-center w-1/2 -mt-4">
                                    <img src="https://i.imgur.com/GCIk21s.png" alt="Logo ANEF" class="h-28 mx-auto"/>
                                    <p class="text-sm">الوكالة الوطنية للمياه والغابات</p>
                                    <p class="text-xs font-bold">AGENCE NATIONALE DES EAUX ET FORETS</p>
                                </div>
                                <div class="text-sm w-1/4 text-right">
                                    <p>Rabat, le ${new Date(bonSortie.dateSortie).toLocaleDateString()}</p>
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
                                <h1 class="text-3xl font-bold text-gray-800 underline">Bon de Sortie</h1>
                            </div>
                            
                            <div class="grid grid-cols-2 gap-8">
                                <div>
                                    <h2 class="text-xl font-bold bg-gray-100 p-3 rounded-t-lg text-gray-700 border">Origine-Pépinière</h2>
                                    <div class="border-l border-r border-b p-4 space-y-2 text-sm">
                                        <p><strong>DRANEF:</strong> ${stock.find(s => s.id === bonSortie.items[0]?.stockItemId)?.dranef || 'N/A'}</p>
                                        <p><strong>Pépinière:</strong> ${bonSortie.pepiniere}</p>
                                        <p><strong>N° bon de sortie:</strong> ${bonSortie.numBonSortie}</p>
                                        <p><strong>N° bon d'enlèvement:</strong> ${bonEnlevement.numBonEnlevement}</p>
                                        <p><strong>Responsable Pépinière:</strong> ${bonSortie.creePar}</p>
                                    </div>
                                </div>
                                <div>
                                    <h2 class="text-xl font-bold bg-gray-100 p-3 rounded-t-lg text-gray-700 border">Destination-Périmètre</h2>
                                    <div class="border-l border-r border-b p-4 space-y-2 text-sm">
                                        <p><strong>DRANEF:</strong> ${need.dranef}</p>
                                        <p><strong>DPANEF:</strong> ${need.dpanef}</p>
                                        <p><strong>Périmètre:</strong> ${need.nomPerimetre}</p>
                                        <p><strong>N° Marché Plantation:</strong> ${need.numMarche}</p>
                                        <p><strong>Titulaire du marché:</strong> ${need.titulaireMarchePlantation}</p>
                                    </div>
                                </div>
                            </div>
    
                            <div class="my-8">
                                 <h2 class="text-xl font-bold text-gray-800 mb-2">Détails des Plants</h2>
                                <table class="w-full text-sm">
                                    <thead class="bg-gray-100 text-left">
                                        <tr>
                                            <th class="p-2">Espèce</th>
                                            <th class="p-2">Conteneur</th>
                                            <th class="p-2">N° Marché Fourniture</th>
                                            <th class="p-2">Provenance</th>
                                            <th class="p-2 text-right">Quantité Enlevée</th>
                                            <th class="p-2 text-center border-l-2">Quantité Réceptionnée</th>
                                        </tr>
                                    </thead>
                                    <tbody>${itemsDetails}</tbody>
                                    <tfoot class="font-bold bg-gray-100">
                                        <tr>
                                            <td class="p-2" colspan="4">Total</td>
                                            <td class="p-2 text-right">${bonSortie.totalQuantiteSortie.toLocaleString()}</td>
                                            <td class="p-2 border-l-2"></td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
    
                            <div class="my-8 space-y-1">
                                <h3 class="text-lg font-semibold text-gray-700">Observations Pépinière</h3>
                                <p class="text-sm p-3 border bg-gray-50 min-h-[50px] rounded-md">${bonSortie.observationsPepiniere || 'Aucune'}</p>
                            </div>
    
                             <div class="mt-16 grid grid-cols-2 gap-16 text-center text-sm text-gray-600">
                                <div><div class="border-t-2 border-gray-400 border-dashed pt-2">Signature (Responsable Pépinière)</div></div>
                                <div><div class="border-t-2 border-gray-400 border-dashed pt-2">Signature (Agent de Suivi)</div></div>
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
                        window.onload = function() { window.print(); window.onafterprint = function() { window.close(); } }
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
                <h2 className="text-2xl font-bold text-slate-700 mb-2">1. Bons d'Enlèvement à Traiter</h2>
                <p className="text-sm text-slate-500 mb-4">Liste des bons d'enlèvement validés pour votre pépinière et non encore totalement satisfaits.</p>
                <div className="overflow-x-auto border rounded-lg">
                    <table className="w-full text-sm text-left text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-100">
                            <tr>
                                <th scope="col" className="px-4 py-3">N° Bon Enlèvement</th>
                                <th scope="col" className="px-4 py-3">Périmètre</th>
                                <th scope="col" className="px-4 py-3">Espèce</th>
                                <th scope="col" className="px-4 py-3 text-right">Qté Demandée</th>
                                <th scope="col" className="px-4 py-3 text-right">Qté Déjà Sortie</th>
                                <th scope="col" className="px-4 py-3 text-right">Qté Restante</th>
                                <th scope="col" className="px-4 py-3 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bonsEnlevementToProcess.map(be => {
                                const need = needs.find(n => n.id === be.needId);
                                const remaining = be.besoinReelDemande - be.quantiteSortie;
                                return (
                                <tr key={be.id} className="bg-white border-b hover:bg-slate-50">
                                    <td className="px-4 py-3 font-mono text-xs">{be.numBonEnlevement}</td>
                                    <td className="px-4 py-3 font-medium text-slate-900">{need?.nomPerimetre || 'N/A'}</td>
                                    <td className="px-4 py-3">{need?.essence || 'N/A'}</td>
                                    <td className="px-4 py-3 text-right font-semibold">{be.besoinReelDemande.toLocaleString()}</td>
                                    <td className="px-4 py-3 text-right text-blue-700">{be.quantiteSortie.toLocaleString()}</td>
                                    <td className="px-4 py-3 text-right font-bold text-emerald-700">{remaining.toLocaleString()}</td>
                                    <td className="px-4 py-3 text-center">
                                        <button onClick={() => handleOpenModal(be)} className="px-3 py-1 text-xs font-medium text-emerald-700 bg-emerald-100 rounded-md hover:bg-emerald-200">
                                            Générer Bon de Sortie
                                        </button>
                                    </td>
                                </tr>
                            )})}
                            {bonsEnlevementToProcess.length === 0 && (
                                <tr><td colSpan={7} className="text-center py-8 text-slate-500">Aucun bon d'enlèvement à traiter.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold text-slate-700 mb-4">2. Historique des Bons de Sortie</h2>
                <div className="overflow-x-auto border rounded-lg">
                    <table className="w-full text-sm text-left text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-100">
                            <tr>
                                <th scope="col" className="px-4 py-3">N° Bon Sortie</th>
                                <th scope="col" className="px-4 py-3">N° Bon Enlèvement</th>
                                <th scope="col" className="px-4 py-3">Espèce(s)</th>
                                <th scope="col" className="px-4 py-3">Date de Sortie</th>
                                <th scope="col" className="px-4 py-3 text-right">Quantité Sortie</th>
                                <th scope="col" className="px-4 py-3">Statut</th>
                                <th scope="col" className="px-4 py-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bonsSortie.map(bs => {
                                const uniqueEspeces = [...new Set(bs.items.map(item => item.espece))].join(', ');
                                return (
                                <tr key={bs.id} className="bg-white border-b hover:bg-slate-50">
                                    <td className="px-4 py-3 font-mono text-xs">{bs.numBonSortie}</td>
                                    <td className="px-4 py-3 font-mono text-xs">{bonsEnlevement.find(be => be.id === bs.bonEnlevementId)?.numBonEnlevement}</td>
                                    <td className="px-4 py-3">{uniqueEspeces}</td>
                                    <td className="px-4 py-3">{new Date(bs.dateSortie).toLocaleDateString()}</td>
                                    <td className="px-4 py-3 text-right font-semibold">{bs.totalQuantiteSortie.toLocaleString()}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusCellStyle(bs.status)}`}>
                                            {bs.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <button onClick={() => handlePrintBonSortie(bs)} className="p-1 rounded-full text-slate-600 hover:bg-slate-100" title="Imprimer le Bon de Sortie">
                                            <PrinterIcon className="w-5 h-5"/>
                                        </button>
                                    </td>
                                </tr>
                            )})}
                             {bonsSortie.length === 0 && (
                                <tr><td colSpan={7} className="text-center py-8 text-slate-500">Aucun bon de sortie généré.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {selectedBE && (
                <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={`Générer Bon de Sortie pour ${selectedBE.numBonEnlevement}`}>
                    <div className="space-y-4">
                        <div className="p-4 bg-slate-50 border rounded-lg grid grid-cols-3 gap-4 text-sm">
                            <div><label className="block font-medium text-slate-500">Qté Demandée</label><p className="font-semibold text-slate-800 text-lg">{selectedBE.besoinReelDemande.toLocaleString()}</p></div>
                            <div><label className="block font-medium text-slate-500">Qté Déjà Sortie</label><p className="font-semibold text-slate-800 text-lg">{selectedBE.quantiteSortie.toLocaleString()}</p></div>
                            <div><label className="block font-medium text-slate-500">Qté Restante</label><p className="font-bold text-emerald-600 text-lg">{(selectedBE.besoinReelDemande - selectedBE.quantiteSortie).toLocaleString()}</p></div>
                        </div>

                        <div className="space-y-3 max-h-64 overflow-y-auto pr-2 border rounded-lg p-3">
                            <h3 className="font-semibold text-slate-700">Sources de plants pour ce bon:</h3>
                             {selectedBE.sources.map(source => {
                                 const stockItem = stock.find(s => s.id === source.stockItemId);
                                 const quantiteDejaSortiePourCeBE = bonsSortie
                                     .filter(bs => bs.bonEnlevementId === selectedBE.id)
                                     .flatMap(bs => bs.items)
                                     .filter(item => item.stockItemId === source.stockItemId)
                                     .reduce((sum, item) => sum + item.quantiteSortie, 0);

                                const quantiteRestantePourCeBESource = source.quantiteAllouee - quantiteDejaSortiePourCeBE;

                                if (quantiteRestantePourCeBESource <= 0) return null;

                                return (
                                    <div key={source.stockItemId} className="p-3 bg-white border rounded-md space-y-2">
                                        <div className="text-xs font-mono text-slate-500">{stockItem?.stockId}</div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-medium text-slate-600">Espèce</label>
                                                <p className="font-semibold text-sm">{stockItem?.espece}</p>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-slate-600">Qté dispo. sur source</label>
                                                <p className="font-semibold text-sm text-emerald-700">{quantiteRestantePourCeBESource.toLocaleString()}</p>
                                            </div>
                                            <div>
                                                <label htmlFor={`quantite-${source.stockItemId}`} className="block text-xs font-medium text-slate-700">Quantité à sortir *</label>
                                                <input
                                                    id={`quantite-${source.stockItemId}`} type="number"
                                                    value={quantites[source.stockItemId] || ''}
                                                    onChange={e => handleQuantityChange(source.stockItemId, e.target.value, quantiteRestantePourCeBESource)}
                                                    min="0" max={quantiteRestantePourCeBESource}
                                                    className="mt-1 block w-full border-slate-300 rounded-md shadow-sm h-9 px-2"
                                                />
                                            </div>
                                            <div>
                                                <label htmlFor={`provenance-${source.stockItemId}`} className="block text-xs font-medium text-slate-700">Provenance (facultatif)</label>
                                                <input
                                                    id={`provenance-${source.stockItemId}`} type="text"
                                                    value={provenances[source.stockItemId] || ''}
                                                    onChange={e => handleProvenanceChange(source.stockItemId, e.target.value)}
                                                    placeholder="Ex: Parcelle A, Ligne 5"
                                                    className="mt-1 block w-full border-slate-300 rounded-md shadow-sm h-9 px-2"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )
                             })}
                        </div>

                        <div>
                            <label htmlFor="observations" className="block text-sm font-medium text-slate-700">Observations</label>
                            <textarea id="observations" value={observations} onChange={e => setObservations(e.target.value)} rows={2} className="mt-1 block w-full border-slate-300 rounded-md shadow-sm" />
                        </div>
                        {error && <p className="text-sm text-red-600">{error}</p>}
                    </div>
                    <div className="flex justify-end pt-6 space-x-2">
                        <button onClick={handleCloseModal} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300">Annuler</button>
                        <button onClick={handleSubmit} className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700">Générer le Bon</button>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default BonSortieTab;