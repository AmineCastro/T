import React, { useMemo, useState, useEffect } from 'react';
import { Need, StockItem, Reservation, StockType, User, ReservationStrategy } from '../types';
import UndoIcon from './icons/UndoIcon';
import ChevronDownIcon from './icons/ChevronDownIcon';
import ChevronUpIcon from './icons/ChevronUpIcon';
import ClockIcon from './icons/ClockIcon';
import AlertTriangleIcon from './icons/AlertTriangleIcon';
import WarehouseIcon from './icons/WarehouseIcon';
import InfoIcon from './icons/InfoIcon';

interface AllocationTabProps {
    needs: Need[];
    stock: StockItem[];
    reservations: Reservation[];
    onManualReserve: (allocations: { [stockItemId: string]: number }, need: Need) => void;
    onCancelReservation: (reservationId: string) => void;
    currentUser: User;
}

// --- START: Inline Allocator Component and Helpers ---

const PEPINIERES_COORDS: { [key: string]: { x: number; y: number } } = {
    'Mamora': { x: 34.02, y: -6.83 }, 'Ifrane': { x: 33.52, y: -5.11 },
    'Guenfouda': { x: 34.68, y: -1.91 }, 'Tafoughalt': { x: 34.84, y: -2.42 },
    'Bab Azhar': { x: 34.21, y: -4.01 }, 'Ait Melloul': { x: 30.33, y: -9.49 },
    'Tétouan': { x: 35.57, y: -5.36 }, 'Tadla': { x: 32.33, y: -6.35 },
    'Sefrou': { x: 33.83, y: -4.83 },
};

const calculateDistance = (p1: {x: number, y: number}, p2: {x: number, y: number} | undefined) => {
    if (!p2) return null;
    const dx = (p1.x - p2.x) * 111; // Approx km per degree
    const dy = (p1.y - p2.y) * 111;
    return Math.round(Math.sqrt(dx * dx + dy * dy));
};

interface InlineAllocatorProps {
    need: Need;
    availableStock: StockItem[];
    onReserve: (allocations: { [stockItemId: string]: number }) => void;
    onClose: () => void;
    strategy: ReservationStrategy;
}

const InlineAllocator: React.FC<InlineAllocatorProps> = ({ need, availableStock, onReserve, onClose, strategy }) => {
    const [allocationAmounts, setAllocationAmounts] = useState<{ [stockItemId: string]: number }>({});
    
    const relevantStock = useMemo(() => {
        return availableStock
            .filter(s => {
                const availableQty = s.quantite - s.quantiteReservee;
                if (s.espece !== need.essence || availableQty <= 0) {
                    return false;
                }
                switch (strategy) {
                    case ReservationStrategy.RESIDUAL_ONLY:
                        return s.type === StockType.RESIDUEL;
                    case ReservationStrategy.NEW_ONLY:
                        return s.type === StockType.NOUVEAU;
                    default:
                        return true;
                }
            })
            .map(s => ({...s, distance: calculateDistance({x: need.x, y: need.y}, PEPINIERES_COORDS[s.pepiniere])}));
    }, [availableStock, need, strategy]);

    const stockByNursery = useMemo(() => {
        const grouped: { [key: string]: { distance: number | null; items: (typeof relevantStock) } } = {};
        relevantStock.forEach(s => {
            if (!grouped[s.pepiniere]) {
                grouped[s.pepiniere] = { distance: s.distance, items: [] };
            }
            grouped[s.pepiniere].items.push(s);
        });
        
        for (const nursery in grouped) {
            grouped[nursery].items.sort((a, b) => {
                if (strategy === ReservationStrategy.NEW_FIRST) {
                    if (a.type === StockType.NOUVEAU && b.type !== StockType.NOUVEAU) return -1;
                    if (a.type !== StockType.NOUVEAU && b.type === StockType.NOUVEAU) return 1;
                } else { // RESIDUAL_FIRST is the default
                    if (a.type === StockType.RESIDUEL && b.type !== StockType.RESIDUEL) return -1;
                    if (a.type !== StockType.RESIDUEL && b.type === StockType.RESIDUEL) return 1;
                }
                return a.anneeLivraison - b.anneeLivraison;
            });
        }

        return Object.entries(grouped).sort(([, a], [, b]) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
    }, [relevantStock, strategy]);

    const handleAmountChange = (stockItemId: string, value: string, max: number) => {
        const numValue = value === '' ? 0 : parseInt(value, 10);
        if (!isNaN(numValue) && numValue >= 0) {
            setAllocationAmounts(prev => ({ ...prev, [stockItemId]: Math.min(numValue, max) }));
        }
    };
    
    const totalAllocated = useMemo(() => Object.values(allocationAmounts).reduce((sum, amount) => sum + (amount || 0), 0), [allocationAmounts]);
    const remainingNeed = (need.nbrePlants - need.allocatedQuantity);
    
    const handleLiquidate = (stockItem: (typeof relevantStock[0])) => {
        const available = stockItem.quantite - stockItem.quantiteReservee;
        const needed = remainingNeed - totalAllocated + (allocationAmounts[stockItem.id] || 0);
        const amountToTake = Math.min(available, needed);
        handleAmountChange(stockItem.id, String(amountToTake), available);
    };

    const handleSubmit = () => {
        if (totalAllocated > 0) {
            onReserve(allocationAmounts);
        }
    };
    
    const noStockMessage = useMemo(() => {
        switch (strategy) {
            case ReservationStrategy.RESIDUAL_ONLY:
                return "Aucun stock de type 'Résiduel' disponible";
            case ReservationStrategy.NEW_ONLY:
                return "Aucun stock de type 'Nouveau' disponible";
            default:
                return "Aucun stock disponible";
        }
    }, [strategy]);

    return (
        <div className="p-4 bg-emerald-50 border-x-4 border-emerald-500 space-y-4">
            <div className="p-4 bg-white rounded-lg shadow-sm border text-center">
                <p className="text-sm text-slate-600">Affectation pour le périmètre</p>
                <h3 className="text-xl font-bold text-emerald-700">{need.nomPerimetre}</h3>
                <div className="mt-2 flex justify-center items-center space-x-6 text-sm">
                    <span>Espèce: <strong className="text-slate-800">{need.essence}</strong></span>
                    <span>Besoin restant: <strong className="text-red-600">{remainingNeed.toLocaleString()} plants</strong></span>
                    <span>Stratégie: <strong className="text-slate-800">{strategy}</strong></span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {stockByNursery.length > 0 ? stockByNursery.map(([nurseryName, nurseryData]) => (
                    <div key={nurseryName} className="bg-white rounded-lg shadow-md border flex flex-col">
                        <div className="p-3 bg-slate-50 border-b rounded-t-lg flex justify-between items-center">
                            <div className="flex items-center space-x-2">
                                <WarehouseIcon className="w-5 h-5 text-slate-500"/>
                                <h4 className="font-bold text-slate-700">{nurseryName}</h4>
                            </div>
                            <span className="text-xs font-semibold text-slate-600 bg-slate-200 px-2 py-1 rounded-full">{nurseryData.distance?.toLocaleString() ?? 'N/A'} km</span>
                        </div>

                        <div className="p-3 space-y-3 flex-grow max-h-80 overflow-y-auto">
                            {nurseryData.items.map(item => {
                                const available = item.quantite - item.quantiteReservee;
                                const currentAllocation = allocationAmounts[item.id] || 0;
                                return (
                                <div key={item.id} className="p-2 border rounded-md bg-slate-50 space-y-2">
                                    <div className="flex justify-between items-center">
                                        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${item.type === StockType.NOUVEAU ? 'bg-sky-100 text-sky-800' : 'bg-amber-100 text-amber-800'}`}>{item.type}</span>
                                        <span className="text-xs font-mono text-slate-500">{item.numMarcheFourniture}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm">Disponible: <strong className="text-emerald-700">{available.toLocaleString()}</strong></span>
                                        <button onClick={() => handleLiquidate(item)} className="px-2 py-1 text-xs text-emerald-700 bg-emerald-100 rounded-md hover:bg-emerald-200">Liquider</button>
                                    </div>
                                    <input
                                        type="number"
                                        min="0" max={available}
                                        value={currentAllocation || ''}
                                        onChange={e => handleAmountChange(item.id, e.target.value, available)}
                                        className="w-full p-1 border rounded text-right"
                                        aria-label={`Quantité à réserver de ${item.stockId}`}
                                        placeholder="Quantité à réserver"
                                    />
                                </div>
                            )})}
                        </div>
                    </div>
                )) : (
                    <div className="md:col-span-2 lg:col-span-3 text-center py-10 bg-white rounded-lg border shadow-sm">
                        <p className="text-slate-500">{noStockMessage} pour l'espèce <strong className="text-slate-700">{need.essence}</strong>.</p>
                    </div>
                )}
            </div>

            <div className="flex justify-between items-center p-3 bg-slate-100 rounded-lg">
                <div className="text-sm space-x-4">
                    <span>Total à Réserver: <strong className="text-slate-800">{totalAllocated.toLocaleString()}</strong></span>
                    <span>Besoin après Op.: <strong className={remainingNeed - totalAllocated < 0 ? 'text-red-600' : 'text-emerald-600'}>{(remainingNeed - totalAllocated).toLocaleString()}</strong></span>
                </div>
                <div className="space-x-2">
                    <button onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300 text-sm">Annuler</button>
                    <button onClick={handleSubmit} disabled={totalAllocated <= 0 || totalAllocated > remainingNeed} className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 disabled:bg-slate-400 text-sm">Créer la Réservation</button>
                </div>
            </div>
             {totalAllocated > remainingNeed && (<p className="text-red-500 text-xs text-right">La quantité réservée ne peut pas dépasser le besoin restant.</p>)}
        </div>
    );
};
// --- END: Inline Allocator Component ---


const AllocationTab: React.FC<AllocationTabProps> = ({ needs, stock, reservations, onManualReserve, onCancelReservation, currentUser }) => {
    // Needs Filters
    const [dranefNeedFilter, setDranefNeedFilter] = useState<string>(currentUser.dranef === 'all' ? 'all' : currentUser.dranef);
    const [dpanefNeedFilter, setDpanefNeedFilter] = useState<string>(currentUser.dpanef || 'all');
    const [especeNeedFilter, setEspeceNeedFilter] = useState<string>('all');
    const [expandedNeedId, setExpandedNeedId] = useState<string | null>(null);
    const [strategy, setStrategy] = useState<ReservationStrategy>(ReservationStrategy.RESIDUAL_FIRST);
    
    useEffect(() => {
        setDranefNeedFilter(currentUser.dranef === 'all' ? 'all' : currentUser.dranef);
        setDpanefNeedFilter(currentUser.dpanef || 'all');
    }, [currentUser]);

    const dranefNeedsOptions = useMemo(() => ['all', ...Array.from(new Set(needs.map(n => n.dranef)))], [needs]);
    const dpanefNeedsOptions = useMemo(() => ['all', ...Array.from(new Set(needs.filter(n => dranefNeedFilter === 'all' || n.dranef === dranefNeedFilter).map(n => n.dpanef)))].sort(), [needs, dranefNeedFilter]);
    const especeNeedsOptions = useMemo(() => ['all', ...Array.from(new Set(needs.map(n => n.essence)))].sort(), [needs]);
    
    const filteredEligibleNeeds = useMemo(() => {
        return needs.filter(n => {
            const isEligible = n.osRbch && n.allocationStatus !== 'Totalement affecté' && n.etatMarche === 'Attribué';
            const dranefMatch = dranefNeedFilter === 'all' || n.dranef === dranefNeedFilter;
            const dpanefMatch = dpanefNeedFilter === 'all' || n.dpanef === dpanefNeedFilter;
            const especeMatch = especeNeedFilter === 'all' || n.essence === especeNeedFilter;
            return isEligible && dranefMatch && dpanefMatch && especeMatch;
        });
    }, [needs, dranefNeedFilter, dpanefNeedFilter, especeNeedFilter]);

    const activeReservations = useMemo(() => reservations.filter(r => r.etat !== 'Annulé').sort((a,b) => new Date(b.dateReservation).getTime() - new Date(a.dateReservation).getTime()), [reservations]);

    const getStatusCellStyle = (status: Reservation['etat']) => {
        switch (status) {
            case 'Confirmé': return 'bg-green-100 text-green-800';
            case 'Réservé': return 'bg-yellow-100 text-yellow-800';
            default: return 'bg-slate-100 text-slate-800';
        }
    };

    const FilterSelect: React.FC<{label: string, id: string, value: string, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void, options: string[], allLabel: string, disabled?: boolean}> = 
    ({label, id, value, onChange, options, allLabel, disabled = false}) => (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-slate-700">{label}</label>
            <select id={id} value={value} onChange={onChange} disabled={disabled} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm rounded-md disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed">
                {options.map(opt => <option key={opt} value={opt}>{opt === 'all' ? allLabel : opt}</option>)}
            </select>
        </div>
    );

    return (
        <div className="space-y-8">
            <div className="bg-white p-6 rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold text-slate-700">Stratégie d'Affectation</h2>
                <div className="flex items-start space-x-2 bg-slate-50 p-4 rounded-lg border my-4 text-sm text-slate-600">
                    <InfoIcon className="w-5 h-5 mt-0.5 text-slate-500 flex-shrink-0"/>
                    <p>
                        Choisissez comment prioriser les lots de stock lors de l'affectation. Cette stratégie s'appliquera à toutes les affectations ci-dessous et influencera l'ordre et la disponibilité des lots de stock.
                    </p>
                </div>
                <div className="max-w-md">
                     <label htmlFor="strategy-select" className="block text-sm font-medium text-slate-700">Stratégie de péréquation</label>
                     <select 
                        id="strategy-select"
                        value={strategy}
                        onChange={(e) => setStrategy(e.target.value as ReservationStrategy)}
                        className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm rounded-md"
                    >
                        {Object.values(ReservationStrategy).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-lg">
                 <div className="flex justify-between items-end mb-4 flex-wrap gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-700">Besoins Éligibles à la Péréquation</h2>
                        <p className="text-sm text-slate-500">Liste des périmètres avec un marché attribué, un OS Rebouchage et un besoin en plants non totalement satisfait.</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <FilterSelect label="DRANEF" id="dranef-need-filter" value={dranefNeedFilter} onChange={e => {setDranefNeedFilter(e.target.value); setDpanefNeedFilter('all');}} options={dranefNeedsOptions} allLabel="Toutes" disabled={currentUser.dranef !== 'all'} />
                        <FilterSelect label="DPANEF" id="dpanef-need-filter" value={dpanefNeedFilter} onChange={e => setDpanefNeedFilter(e.target.value)} options={dpanefNeedsOptions} allLabel="Toutes" disabled={!!currentUser.dpanef}/>
                        <FilterSelect label="Espèce" id="espece-need-filter" value={especeNeedFilter} onChange={e => setEspeceNeedFilter(e.target.value)} options={especeNeedsOptions} allLabel="Toutes"/>
                    </div>
                </div>
                <div className="overflow-x-auto border rounded-lg">
                    <table className="w-full text-sm text-left text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-100">
                            <tr>
                                <th scope="col" className="px-4 py-3">Périmètre</th><th scope="col" className="px-4 py-3">DPANEF</th><th scope="col" className="px-4 py-3">Espèce</th>
                                <th scope="col" className="px-4 py-3 text-center">OS P. Sol</th>
                                <th scope="col" className="px-4 py-3 text-center">OS Rebouchage</th>
                                <th scope="col" className="px-4 py-3 text-right">Besoin Restant</th><th scope="col" className="px-4 py-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredEligibleNeeds.map((need, index) => (
                                <React.Fragment key={need.id}>
                                    <tr 
                                        className="border-b bg-white hover:bg-emerald-50 transition-colors duration-200 animate-fadeInUp"
                                        style={{ animationDelay: `${index * 30}ms` }}
                                    >
                                        <td className="px-4 py-3 font-medium text-slate-900">{need.nomPerimetre}</td>
                                        <td className="px-4 py-3">{need.dpanef}</td>
                                        <td className="px-4 py-3">{need.essence}</td>
                                        <td className="px-4 py-3 text-center">
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${need.osPsol ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-700'}`}>
                                                {need.osPsol ? 'Oui' : 'Non'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${need.osRbch ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-700'}`}>
                                                {need.osRbch ? 'Oui' : 'Non'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 font-semibold text-right text-red-600">{(need.nbrePlants - need.allocatedQuantity).toLocaleString()}</td>
                                        <td className="px-4 py-3 text-center">
                                            <button onClick={() => setExpandedNeedId(expandedNeedId === need.id ? null : need.id)} className="px-3 py-1 text-xs font-medium text-emerald-700 bg-emerald-100 rounded-md hover:bg-emerald-200 flex items-center justify-center mx-auto space-x-1">
                                                <span>{expandedNeedId === need.id ? 'Fermer' : "Gérer l'affectation"}</span>
                                                {expandedNeedId === need.id ? <ChevronUpIcon className="w-3 h-3"/> : <ChevronDownIcon className="w-3 h-3"/>}
                                            </button>
                                        </td>
                                    </tr>
                                     <tr>
                                        <td colSpan={7} className="p-0">
                                            <div className={`transition-all duration-500 ease-in-out overflow-hidden ${expandedNeedId === need.id ? 'max-h-[50rem]' : 'max-h-0'}`}>
                                                <InlineAllocator
                                                    need={need}
                                                    availableStock={stock}
                                                    strategy={strategy}
                                                    onReserve={(allocs) => {
                                                        onManualReserve(allocs, need);
                                                        setExpandedNeedId(null);
                                                    }}
                                                    onClose={() => setExpandedNeedId(null)}
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                </React.Fragment>
                            ))}
                            {filteredEligibleNeeds.length === 0 && (
                                <tr><td colSpan={7} className="text-center py-8 text-slate-500">Aucun besoin éligible ne correspond aux filtres.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold text-slate-700 mb-4">Historique des Affectations</h2>
                <div className="overflow-x-auto border rounded-lg max-h-[40rem]">
                    <table className="w-full text-sm text-left text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-100 sticky top-0">
                            <tr>
                                <th className="px-2 py-3">Périmètre</th><th className="px-2 py-3">Espèce</th><th className="px-2 py-3 text-right">Qté Affectée</th>
                                <th className="px-2 py-3">Pépinière</th><th className="px-2 py-3">ID Stock</th>
                                <th className="px-2 py-3">N° Marché Fourniture</th><th className="px-2 py-3">État</th><th className="px-2 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                             {activeReservations.length > 0 ? activeReservations.map((res, resIndex) => {
                                const needInfo = needs.find(n => n.id === res.needId);
                                const reservationDate = new Date(res.dateReservation);
                                const expiryDate = new Date(new Date(res.dateReservation).setDate(reservationDate.getDate() + 30));
                                const now = new Date();
                                const isExpired = now > expiryDate;
                                const daysRemaining = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 3600 * 24));

                                return res.sources.map((source, index) => {
                                    const stockInfo = stock.find(s => s.id === source.stockItemId);
                                    const isFirstRow = index === 0;
                                    return (
                                        <tr 
                                            key={`${res.id}-${source.stockItemId}`} 
                                            className="border-b animate-fadeInUp"
                                            style={{ animationDelay: `${(resIndex * res.sources.length + index) * 30}ms` }}
                                        >
                                            {isFirstRow ? (<td rowSpan={res.sources.length} className="px-2 py-2 font-medium text-slate-900 border-r align-top">{needInfo?.nomPerimetre}</td>) : null}
                                            {isFirstRow ? (<td rowSpan={res.sources.length} className="px-2 py-2 border-r align-top">{res.espece}</td>) : null}
                                            <td className="px-2 py-2 text-right font-semibold">{source.quantityTaken.toLocaleString()}</td>
                                            <td className="px-2 py-2">{stockInfo?.pepiniere}</td>
                                            <td className="px-2 py-2 font-mono text-xs">{stockInfo?.stockId}</td>
                                            <td className="px-2 py-2 font-mono text-xs">{stockInfo?.numMarcheFourniture}</td>
                                            {isFirstRow ? (<td rowSpan={res.sources.length} className="px-2 py-2 border-r align-top">
                                                 <div className="flex items-center space-x-1">
                                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusCellStyle(res.etat)}`}>{res.etat}</span>
                                                    {res.etat === 'Réservé' && (
                                                        isExpired ? (
                                                            <span title="Cette réservation a expiré."><AlertTriangleIcon className="w-4 h-4 text-red-500" /></span>
                                                        ) : daysRemaining <= 7 ? (
                                                            <span title={`Expire dans ${daysRemaining} jour(s).`}><ClockIcon className="w-4 h-4 text-amber-500" /></span>
                                                        ) : null
                                                    )}
                                                </div>
                                            </td>) : null}
                                            {isFirstRow && res.etat === 'Réservé' ? (
                                                <td rowSpan={res.sources.length} className="px-2 py-2 align-top">
                                                    <div className="flex items-center space-x-1">
                                                        <button onClick={() => onCancelReservation(res.id)} className="text-slate-500 hover:text-red-600 p-1 rounded-full hover:bg-red-100" title="Annuler"><UndoIcon className="w-4 h-4"/></button>
                                                    </div>
                                                </td>
                                            ) : isFirstRow ? <td rowSpan={res.sources.length}></td> : null}
                                        </tr>
                                    )
                                })
                             }) : (<tr><td colSpan={8} className="text-center py-8 text-slate-500">Aucune réservation effectuée.</td></tr>)}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AllocationTab;