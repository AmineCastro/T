import React from 'react';
import { Need, EtatMarche } from '../types';
import EditIcon from './icons/EditIcon';
import TrashIcon from './icons/TrashIcon';

interface NeedsTabProps {
    needs: Need[];
    setNeeds: React.Dispatch<React.SetStateAction<Need[]>>;
}

const NeedsTab: React.FC<NeedsTabProps> = ({ needs, setNeeds }) => {
    // In a real app, these would open modals with forms
    const handleEdit = (id: string) => alert(`Editing need ${id}`);
    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this need?')) {
            setNeeds(currentNeeds => currentNeeds.filter(need => need.id !== id));
        }
    };

    const getStatusCellStyle = (status: Need['allocationStatus']) => {
        switch (status) {
            case 'Totalement affecté': return 'bg-green-100 text-green-800';
            case 'Partiellement affecté': return 'bg-yellow-100 text-yellow-800';
            case 'Non affecté': return 'bg-slate-100 text-slate-800';
            default: return '';
        }
    };

    const getMarketStatusCellStyle = (status: EtatMarche) => {
        switch (status) {
            case 'Attribué': return 'bg-emerald-100 text-emerald-800';
            case 'Non attribué': return 'bg-slate-100 text-slate-800';
            case 'Résilié': return 'bg-red-100 text-red-800';
            case 'Ajourné': return 'bg-amber-100 text-amber-800';
            default: return '';
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-700">Listing Global des Besoins</h2>
                {/* <button className="... a button to add new needs ...">Add Need</button> */}
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-slate-500">
                    <thead className="text-xs text-slate-700 uppercase bg-slate-100">
                        <tr>
                            <th scope="col" className="px-4 py-3">DRANEF</th>
                            <th scope="col" className="px-4 py-3">DPANEF</th>
                            <th scope="col" className="px-4 py-3">Nom périmètre</th>
                            <th scope="col" className="px-4 py-3">Essence</th>
                            <th scope="col" className="px-4 py-3">Besoin (Plants)</th>
                            <th scope="col" className="px-4 py-3">Affecté (Plants)</th>
                            <th scope="col" className="px-4 py-3">Statut Affectation</th>
                            <th scope="col" className="px-4 py-3 text-center">OS P. Sol</th>
                            <th scope="col" className="px-4 py-3 text-center">OS Rebouchage</th>
                            <th scope="col" className="px-4 py-3">État Marché</th>
                            <th scope="col" className="px-4 py-3">N° Marché</th>
                            <th scope="col" className="px-4 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {needs.map((need, index) => (
                            <tr 
                                key={need.id} 
                                className="bg-white border-b hover:bg-emerald-50 transition-colors duration-200 animate-fadeInUp"
                                style={{ animationDelay: `${index * 30}ms` }}
                            >
                                <td className="px-4 py-3 font-medium text-slate-900">{need.dranef}</td>
                                <td className="px-4 py-3">{need.dpanef}</td>
                                <td className="px-4 py-3">{need.nomPerimetre}</td>
                                <td className="px-4 py-3">{need.essence}</td>
                                <td className="px-4 py-3 text-right font-semibold">{need.nbrePlants.toLocaleString()}</td>
                                <td className="px-4 py-3 text-right font-semibold text-emerald-700">{need.allocatedQuantity.toLocaleString()}</td>
                                 <td className="px-4 py-3">
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusCellStyle(need.allocationStatus)}`}>
                                        {need.allocationStatus}
                                    </span>
                                </td>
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
                                <td className="px-4 py-3">
                                     <span className={`px-2 py-1 text-xs font-medium rounded-full ${getMarketStatusCellStyle(need.etatMarche)}`}>
                                        {need.etatMarche}
                                    </span>
                                </td>
                                <td className="px-4 py-3">{need.numMarche}</td>
                                <td className="px-4 py-3">
                                    <div className="flex items-center space-x-2">
                                        <button onClick={() => handleEdit(need.id)} className="text-blue-500 hover:text-blue-700"><EditIcon className="w-4 h-4" /></button>
                                        <button onClick={() => handleDelete(need.id)} className="text-red-500 hover:text-red-700"><TrashIcon className="w-4 h-4" /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default NeedsTab;