
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Need, StockItem, Reservation, StockType, User, Reception, ReceptionStatus, StockEvaluation, StockEvaluationStatus, Notification, Tab, BonEnlevement, BonEnlevementStatus, BonEnlevementEtat, BonSortie, BonSortieStatus, DemandeSubvention, DemandeurType, DemandeSubventionStatus, NationalProgramItem, AdjustmentRates } from './types';
import NeedsTab from './components/NeedsTab';
import StockTab from './components/StockTab';
import AllocationTab from './components/AllocationTab';
import TDCTab from './components/TDCTab';
import StockEvaluationTab from './components/StockEvaluationTab';
import ReceptionTab from './components/ReceptionTab';
import BonEnlevementTab from './components/BonEnlevementTab';
import BonSortieTab from './components/BonSortieTab';
import SubventionTab from './components/SubventionTab';
import ProgrammationTab from './components/ProgrammationTab';
import TreeIcon from './components/icons/TreeIcon';
import WarehouseIcon from './components/icons/WarehouseIcon';
import CalculatorIcon from './components/icons/CalculatorIcon';
import TDCIcon from './components/icons/TDCIcon';
import UpdateIcon from './components/icons/UpdateIcon';
import UserIcon from './components/icons/UserIcon';
import TruckIcon from './components/icons/TruckIcon';
import ClipboardCheckIcon from './components/icons/ClipboardCheckIcon';
import BoxArrowOutIcon from './components/icons/BoxArrowOutIcon';
import HandshakeIcon from './components/icons/HandshakeIcon';
import SitemapIcon from './components/icons/SitemapIcon';
import Notifications from './components/Notifications';

const users: User[] = [
    { id: 'user-ssp', name: 'Admin Central (SSP)', role: 'SSP', dranef: 'all' },
    { id: 'user-dranef-oriental', name: 'DRANEF Oriental', role: 'DRANEF', dranef: 'Oriental' },
    { id: 'user-sgf-oriental', name: 'SGF Oriental', role: 'SGF', dranef: 'Oriental' },
    { id: 'user-cgf-berkane', name: 'CGF Berkane', role: 'CGF', dranef: 'Oriental', dpanef: 'BERKANE' },
    { id: 'user-dpanef-berkane', name: 'DPANEF Berkane', role: 'DPANEF', dranef: 'Oriental', dpanef: 'BERKANE' },
    { id: 'user-resp-pep-tafoughalt', name: 'Responsable Pépinière Tafoughalt', role: 'Responsable Pépinière', dranef: 'Oriental', pepiniere: 'Tafoughalt' },
    { id: 'user-dranef-fes', name: 'DRANEF Fès-Meknès', role: 'DRANEF', dranef: 'Fès-Meknès' },
    { id: 'user-sgf-fes', name: 'SGF Fès-Meknès', role: 'SGF', dranef: 'Fès-Meknès' },
    { id: 'user-cgf-taza', name: 'CGF Taza', role: 'CGF', dranef: 'Fès-Meknès', dpanef: 'TAZA' },
    { id: 'user-dpanef-taza', name: 'DPANEF Taza', role: 'DPANEF', dranef: 'Fès-Meknès', dpanef: 'TAZA' },
    { id: 'user-dranef-rabat', name: 'DRANEF Rabat-Salé-Kénitra', role: 'DRANEF', dranef: 'Rabat-Salé-Kénitra' },
    { id: 'user-resp-pep-mamora', name: 'Responsable Pépinière Mamora', role: 'Responsable Pépinière', dranef: 'Rabat-Salé-Kénitra', pepiniere: 'Mamora' },
];


const App: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('programmation');
    const [currentUser, setCurrentUser] = useState<User>(users[0]);

    const [needs, setNeeds] = useState<Need[]>([
        { id: 'need-1', dranef: 'Oriental', cp: 'CP1', dpanef: 'BERKANE', projet: 'Projet A', nomPerimetre: 'Ouaoulout', x: 34.9, y: -2.3, typeTravaux: 'Reboisement', superficie: 50, nbrePlants: 3200, essence: 'Caroubier', pepiniereSysteme: 'Tafoughalt', etatMarche: 'Attribué', numMarche: 'Marché 35/2024', osPsol: true, osRbch: true, allocationStatus: 'Non affecté', allocatedQuantity: 0, titulaireMarchePlantation: 'ENTREPRISE A', conteneurElevage: 'Sachet' },
        { id: 'need-2', dranef: 'Fès-Meknès', cp: 'CP2', dpanef: 'TAZA', projet: 'Projet B', nomPerimetre: 'Jbel Tazzeka', x: 34.0, y: -4.1, typeTravaux: 'Rebouchage', superficie: 120, nbrePlants: 50000, essence: "Cèdre d'Atlas", pepiniereSysteme: 'Bab Azhar', etatMarche: 'Attribué', numMarche: 'Marché 12/2024', osPsol: true, osRbch: true, allocationStatus: 'Totalement affecté', allocatedQuantity: 50000, titulaireMarchePlantation: 'ENTREPRISE B', conteneurElevage: 'Portoir' },
        { id: 'need-3', dranef: 'Souss-Massa', cp: 'CP3', dpanef: 'AGADIR', projet: 'Projet C', nomPerimetre: 'Forêt Arganier', x: 30.4, y: -9.5, typeTravaux: 'Reboisement', superficie: 200, nbrePlants: 80000, essence: 'Arganier', pepiniereSysteme: 'Ait Melloul', etatMarche: 'Non attribué', numMarche: 'Marché 05/2025', osPsol: false, osRbch: false, allocationStatus: 'Non affecté', allocatedQuantity: 0, titulaireMarchePlantation: 'N/A', conteneurElevage: 'Sachet' },
        { id: 'need-4', dranef: 'Oriental', cp: 'CP4', dpanef: 'JERADA', projet: 'Projet D', nomPerimetre: 'Bni Mathar', x: 34.1, y: -2.0, typeTravaux: 'Reboisement', superficie: 80, nbrePlants: 45000, essence: "Pin d'Alep", pepiniereSysteme: 'Guenfouda', etatMarche: 'Attribué', numMarche: 'Marché 41/2024', osPsol: true, osRbch: true, allocationStatus: 'Non affecté', allocatedQuantity: 0, titulaireMarchePlantation: 'ENTREPRISE C', conteneurElevage: 'Sachet' },
        { id: 'need-5', dranef: 'Rabat-Salé-Kénitra', cp: 'CP5', dpanef: 'KHEMISSET', projet: 'Projet E', nomPerimetre: 'Oulmès', x: 33.4, y: -6.0, typeTravaux: 'Reboisement', superficie: 150, nbrePlants: 75000, essence: 'Thuya', pepiniereSysteme: 'Mamora', etatMarche: 'Attribué', numMarche: 'Marché 18/2024', osPsol: true, osRbch: true, allocationStatus: 'Non affecté', allocatedQuantity: 0, titulaireMarchePlantation: 'ENTREPRISE D', conteneurElevage: 'Portoir' },
        { id: 'need-6', dranef: 'Tanger-Tétouan-Al Hoceïma', cp: 'CP6', dpanef: 'CHEFCHAOUEN', projet: 'Projet F', nomPerimetre: 'Talasseltane', x: 35.1, y: -5.1, typeTravaux: 'Rebouchage', superficie: 60, nbrePlants: 30000, essence: 'Chêne liège', pepiniereSysteme: 'Tétouan', etatMarche: 'Attribué', numMarche: 'Marché 22/2024', osPsol: true, osRbch: true, allocationStatus: 'Non affecté', allocatedQuantity: 0, titulaireMarchePlantation: 'ENTREPRISE E', conteneurElevage: 'Sachet' },
        { id: 'need-7', dranef: 'Fès-Meknès', cp: 'CP7', dpanef: 'IFRANE', projet: 'Projet G', nomPerimetre: 'Cèdreraie Ifrane', x: 33.5, y: -5.1, typeTravaux: 'Reboisement', superficie: 100, nbrePlants: 60000, essence: "Cèdre d'Atlas", pepiniereSysteme: 'Ifrane', etatMarche: 'Attribué', numMarche: 'Marché 30/2024', osPsol: true, osRbch: true, allocationStatus: 'Non affecté', allocatedQuantity: 0, titulaireMarchePlantation: 'ENTREPRISE B', conteneurElevage: 'Portoir' },
        { id: 'need-8', dranef: 'Souss-Massa', cp: 'CP8', dpanef: 'TIZNIT', projet: 'Projet H', nomPerimetre: 'Ait Ouafka', x: 29.7, y: -9.7, typeTravaux: 'Reboisement', superficie: 300, nbrePlants: 90000, essence: 'Arganier', pepiniereSysteme: 'Ait Melloul', etatMarche: 'Attribué', numMarche: 'Marché 11/2025', osPsol: false, osRbch: true, allocationStatus: 'Non affecté', allocatedQuantity: 0, titulaireMarchePlantation: 'ENTREPRISE F', conteneurElevage: 'Sachet' },
        { id: 'need-9', dranef: 'Rabat-Salé-Kénitra', cp: 'CP9', dpanef: 'SIDI SLIMANE', projet: 'Projet I', nomPerimetre: 'Forêt Gharb', x: 34.2, y: -6.0, typeTravaux: 'Rebouchage', superficie: 90, nbrePlants: 40000, essence: 'Pin maritime', pepiniereSysteme: 'Mamora', etatMarche: 'Attribué', numMarche: 'Marché 02/2024', osPsol: true, osRbch: true, allocationStatus: 'Non affecté', allocatedQuantity: 0, titulaireMarchePlantation: 'ENTREPRISE G', conteneurElevage: 'Portoir' },
        { id: 'need-10', dranef: 'Oriental', cp: 'CP10', dpanef: 'FIGUIG', projet: 'Projet J', nomPerimetre: 'Hauts Plateaux', x: 32.1, y: -1.2, typeTravaux: 'Reboisement', superficie: 250, nbrePlants: 15000, essence: 'Caroubier', pepiniereSysteme: 'Tafoughalt', etatMarche: 'Attribué', numMarche: 'Marché 55/2024', osPsol: true, osRbch: true, allocationStatus: 'Non affecté', allocatedQuantity: 0, titulaireMarchePlantation: 'ENTREPRISE H', conteneurElevage: 'Sachet' },
        { id: 'need-11', dranef: 'Béni Mellal-Khénifra', cp: 'CP11', dpanef: 'KHENIFRA', projet: 'Projet K', nomPerimetre: 'Ajdir Izayane', x: 32.9, y: -5.6, typeTravaux: 'Rebouchage', superficie: 70, nbrePlants: 35000, essence: 'Eucalyptus', pepiniereSysteme: 'Tadla', etatMarche: 'Ajourné', numMarche: 'Marché 09/2025', osPsol: false, osRbch: false, allocationStatus: 'Non affecté', allocatedQuantity: 0, titulaireMarchePlantation: 'N/A', conteneurElevage: 'Sachet' },
        { id: 'need-12', dranef: 'Fès-Meknès', cp: 'CP12', dpanef: 'SEFROU', projet: 'Projet L', nomPerimetre: 'Bhalil', x: 33.8, y: -4.8, typeTravaux: 'Reboisement', superficie: 40, nbrePlants: 22000, essence: 'Chêne vert', pepiniereSysteme: 'Sefrou', etatMarche: 'Attribué', numMarche: 'Marché 28/2024', osPsol: true, osRbch: true, allocationStatus: 'Non affecté', allocatedQuantity: 0, titulaireMarchePlantation: 'ENTREPRISE I', conteneurElevage: 'Sachet' },
        { id: 'need-13', dranef: 'Souss-Massa', cp: 'CP3', dpanef: 'AGADIR', projet: 'Projet M', nomPerimetre: 'Réserve Massa', x: 30.1, y: -9.6, typeTravaux: 'Rebouchage', superficie: 180, nbrePlants: 65000, essence: 'Arganier', pepiniereSysteme: 'Ait Melloul', etatMarche: 'Attribué', numMarche: 'Marché 19/2024', osPsol: true, osRbch: true, allocationStatus: 'Non affecté', allocatedQuantity: 0, titulaireMarchePlantation: 'ENTREPRISE F', conteneurElevage: 'Sachet' },
    ]);

    const [stock, setStock] = useState<StockItem[]>([
        { id: 'stock-1', stockId: 'CA.FM-BA.05/ANEF/2024(24).N', espece: "Cèdre d'Atlas", dranef: 'Fès-Meknès', pepiniere: 'Bab Azhar', anneeLivraison: 2024, type: StockType.NOUVEAU, quantite: 549235, quantiteInitiale: 599235, quantiteReservee: 0, numMarcheFourniture: '05/ANEF/2024' },
        { id: 'stock-2', stockId: 'C.O-TA.01/ANEF/2024(24).N', espece: 'Caroubier', dranef: 'Oriental', pepiniere: 'Tafoughalt', anneeLivraison: 2024, type: StockType.NOUVEAU, quantite: 2500, quantiteInitiale: 2500, quantiteReservee: 0, numMarcheFourniture: '01/ANEF/2024' },
        { id: 'stock-3', stockId: 'A.SM-AM.05/ANEF/2024(24).N', espece: 'Arganier', dranef: 'Souss-Massa', pepiniere: 'Ait Melloul', anneeLivraison: 2024, type: StockType.NOUVEAU, quantite: 100000, quantiteInitiale: 100000, quantiteReservee: 0, numMarcheFourniture: '05/ANEF/2024' },
        { id: 'stock-4', stockId: 'CA.FM-IF.12/ANEF/2023(23).R', espece: "Cèdre d'Atlas", dranef: 'Fès-Meknès', pepiniere: 'Ifrane', anneeLivraison: 2023, type: StockType.RESIDUEL, quantite: 15000, quantiteInitiale: 15000, quantiteReservee: 0, numMarcheFourniture: '12/ANEF/2023' },
        { id: 'stock-5', stockId: 'C.O-TA.12/ANEF/2023(23).R', espece: 'Caroubier', dranef: 'Oriental', pepiniere: 'Tafoughalt', anneeLivraison: 2023, type: StockType.RESIDUEL, quantite: 1000, quantiteInitiale: 1000, quantiteReservee: 0, numMarcheFourniture: '12/ANEF/2023' },
        { id: 'stock-6', stockId: 'PA.O-GU.06/ANEF/2024(24).N', espece: "Pin d'Alep", dranef: 'Oriental', pepiniere: 'Guenfouda', anneeLivraison: 2024, type: StockType.NOUVEAU, quantite: 150000, quantiteInitiale: 150000, quantiteReservee: 0, numMarcheFourniture: '06/ANEF/2024' },
        { id: 'stock-7', stockId: 'PA.O-GU.13/ANEF/2023(23).R', espece: "Pin d'Alep", dranef: 'Oriental', pepiniere: 'Guenfouda', anneeLivraison: 2023, type: StockType.RESIDUEL, quantite: 25000, quantiteInitiale: 25000, quantiteReservee: 0, numMarcheFourniture: '13/ANEF/2023' },
        { id: 'stock-8', stockId: 'T.RSK-MA.07/ANEF/2024(24).N', espece: 'Thuya', dranef: 'Rabat-Salé-Kénitra', pepiniere: 'Mamora', anneeLivraison: 2024, type: StockType.NOUVEAU, quantite: 199500, quantiteInitiale: 200000, quantiteReservee: 0, numMarcheFourniture: '07/ANEF/2024' },
        { id: 'stock-9', stockId: 'CL.TTA-TE.08/ANEF/2024(24).N', espece: 'Chêne liège', dranef: 'Tanger-Tétouan-Al Hoceïma', pepiniere: 'Tétouan', anneeLivraison: 2024, type: StockType.NOUVEAU, quantite: 80000, quantiteInitiale: 80000, quantiteReservee: 0, numMarcheFourniture: '08/ANEF/2024' },
        { id: 'stock-10', stockId: 'CA.FM-IF.09/ANEF/2024(24).N', espece: "Cèdre d'Atlas", dranef: 'Fès-Meknès', pepiniere: 'Ifrane', anneeLivraison: 2024, type: StockType.NOUVEAU, quantite: 300000, quantiteInitiale: 300000, quantiteReservee: 0, numMarcheFourniture: '09/ANEF/2024' },
        { id: 'stock-11', stockId: 'A.SM-AM.14/ANEF/2023(23).R', espece: 'Arganier', dranef: 'Souss-Massa', pepiniere: 'Ait Melloul', anneeLivraison: 2023, type: StockType.RESIDUEL, quantite: 40000, quantiteInitiale: 40000, quantiteReservee: 0, numMarcheFourniture: '14/ANEF/2023' },
        { id: 'stock-12', stockId: 'PM.RSK-MA.10/ANEF/2024(24).N', espece: 'Pin maritime', dranef: 'Rabat-Salé-Kénitra', pepiniere: 'Mamora', anneeLivraison: 2024, type: StockType.NOUVEAU, quantite: 120000, quantiteInitiale: 120000, quantiteReservee: 0, numMarcheFourniture: '10/ANEF/2024' },
        { id: 'stock-13', stockId: 'C.O-TA.11/ANEF/2024(24).N', espece: 'Caroubier', dranef: 'Oriental', pepiniere: 'Tafoughalt', anneeLivraison: 2024, type: StockType.NOUVEAU, quantite: 20000, quantiteInitiale: 20000, quantiteReservee: 0, numMarcheFourniture: '11/ANEF/2024' },
        { id: 'stock-14', stockId: 'E.BMK-TA.12/ANEF/2024(24).N', espece: 'Eucalyptus', dranef: 'Béni Mellal-Khénifra', pepiniere: 'Tadla', anneeLivraison: 2024, type: StockType.NOUVEAU, quantite: 95000, quantiteInitiale: 95000, quantiteReservee: 0, numMarcheFourniture: '12/ANEF/2024' },
        { id: 'stock-15', stockId: 'CV.FM-SE.15/ANEF/2023(23).R', espece: 'Chêne vert', dranef: 'Fès-Meknès', pepiniere: 'Sefrou', anneeLivraison: 2023, type: StockType.RESIDUEL, quantite: 30000, quantiteInitiale: 30000, quantiteReservee: 0, numMarcheFourniture: '15/ANEF/2023' },
    ]);

    const [reservations, setReservations] = useState<Reservation[]>([
        {
            id: 'res-need-2-initial',
            needId: 'need-2',
            dranef: 'Fès-Meknès',
            dpanef: 'TAZA',
            numMarche: 'Marché 12/2024',
            nomPerimetre: 'Jbel Tazzeka',
            espece: "Cèdre d'Atlas",
            besoinReel: 50000,
            totalReserve: 50000,
            etat: 'Confirmé',
            sources: [{ stockItemId: 'stock-1', quantityTaken: 50000 }],
            dateReservation: new Date(Date.now() - 3600 * 1000 * 24 * 15).toISOString(), // 15 days ago
            bonEnlevementId: 'be-1-initial',
        }
    ]);
    const [receptions, setReceptions] = useState<Reception[]>([]);
    const [stockEvaluations, setStockEvaluations] = useState<StockEvaluation[]>([]);
    const [bonsEnlevement, setBonsEnlevement] = useState<BonEnlevement[]>([
        {
            id: 'be-1-initial',
            numBonEnlevement: 'BE-2024-0001',
            type: 'Reboisement',
            reservationId: 'res-need-2-initial',
            needId: 'need-2',
            dranefPerimetre: 'Fès-Meknès',
            status: BonEnlevementStatus.VALIDATED,
            etat: BonEnlevementEtat.PARTIALLY_SATISFIED,
            besoinPrevu: 50000,
            besoinReelDemande: 50000,
            dateCreation: new Date(Date.now() - 3600 * 1000 * 24 * 14).toISOString(), // 14 days ago
            dateValidation: new Date(Date.now() - 3600 * 1000 * 24 * 13).toISOString(), // 13 days ago
            quantiteSortie: 20000,
            sources: [{
                stockItemId: 'stock-1',
                pepiniere: 'Bab Azhar',
                numMarcheFourniture: '05/ANEF/2024',
                stockId: 'CA.FM-BA.05/ANEF/2024(24).N',
                quantiteAllouee: 50000,
            }],
        }
    ]);
    const [bonsSortie, setBonsSortie] = useState<BonSortie[]>([
        {
            id: 'bs-1-initial',
            numBonSortie: 'BS-2024-00001',
            bonEnlevementId: 'be-1-initial',
            pepiniere: 'Bab Azhar',
            dateSortie: new Date(Date.now() - 3600 * 1000 * 24 * 5).toISOString(), // 5 days ago
            items: [{
                stockItemId: 'stock-1',
                espece: "Cèdre d'Atlas",
                quantiteSortie: 20000,
            }],
            totalQuantiteSortie: 20000,
            creePar: 'User SGF Fès-Meknès', // Placeholder user
            status: BonSortieStatus.CREATED,
        }
    ]);
    const [demandesSubvention, setDemandesSubvention] = useState<DemandeSubvention[]>([
        {
          id: 'sub-1',
          dranef: 'Oriental',
          dpanef: 'BERKANE',
          demandeur: {
            type: DemandeurType.PARTICULIER,
            nomRaisonSociale: 'Ahmed Alami',
            cin: 'AB123456',
          },
          essencesDemandees: [
            { nom: 'Caroubier', nombre: 50 },
            { nom: "Pin d'Alep", nombre: 100 },
          ],
          status: DemandeSubventionStatus.EN_COURS,
          dateDemande: new Date(Date.now() - 3600 * 1000 * 24 * 5).toISOString(),
          saisiPar: 'CGF Berkane',
        },
        {
            id: 'sub-2',
            dranef: 'Fès-Meknès',
            dpanef: 'TAZA',
            demandeur: {
              type: DemandeurType.SOCIETE,
              nomRaisonSociale: 'Agri Taza SARL',
              ice: '001234567890123',
            },
            essencesDemandees: [
              { nom: "Cèdre d'Atlas", nombre: 250 },
            ],
            status: DemandeSubventionStatus.EN_COURS,
            dateDemande: new Date(Date.now() - 3600 * 1000 * 24 * 10).toISOString(),
            saisiPar: 'CGF Taza',
        },
        {
            id: 'sub-3',
            dranef: 'Rabat-Salé-Kénitra',
            dpanef: 'KHEMISSET',
            demandeur: {
              type: DemandeurType.ADMINISTRATION_PUB,
              nomRaisonSociale: 'Commune Oulmès',
              motif: 'Revégétalisation espace public',
            },
            essencesDemandees: [
              { nom: 'Thuya', nombre: 500 },
            ],
            status: DemandeSubventionStatus.SATISFAITE,
            essencesSatisfaites: [{
                nom: 'Thuya',
                nombre: 500,
                sourceStockItemId: 'stock-8',
                sourceStockId: 'T.RSK-MA.07/ANEF/2024(24).N',
            }],
            totalSatisfait: 500,
            dateDemande: new Date(Date.now() - 3600 * 1000 * 24 * 30).toISOString(),
            dateTraitement: new Date(Date.now() - 3600 * 1000 * 24 * 20).toISOString(),
            saisiPar: 'DPANEF KHEMISSET',
            traitePar: 'DRANEF Rabat-Salé-Kénitra',
            bonEnlevementId: 'be-sub-initial', // Example of a satisfied one
          }
    ]);
    const [notifications, setNotifications] = useState<Notification[]>([
        { id: 'notif-1', message: "La réception pour le marché 25/ANEF/2024 attend votre validation.", type: 'warning', timestamp: new Date(Date.now() - 3600 * 1000 * 2).toISOString(), isRead: false, recipientRole: 'DRANEF', recipientDranef: 'Fès-Meknès', linkTo: 'stock-reception' },
        { id: 'notif-2', message: "Évaluation de stock pour CA.FM-BA.05/ANEF/2024(24).N soumise par Admin Central (SSP).", type: 'info', timestamp: new Date(Date.now() - 3600 * 1000 * 24 * 3).toISOString(), isRead: true, recipientRole: 'SSP', linkTo: 'stock-evaluation' }
    ]);
    
    // --- START: State for Programmation Feature ---
    const [nationalProgram, setNationalProgram] = useState<NationalProgramItem[]>([]);
    const [defaultAdjustmentRates, setDefaultAdjustmentRates] = useState<AdjustmentRates>({
        attribution: 95, opposition: 2, desistement: 1, ajournement: 3
    });
    const [dranefAdjustmentRates, setDranefAdjustmentRates] = useState<{ [dranef: string]: AdjustmentRates }>({});

    // FIX: Moved 'addNotification' before all handlers that use it to fix 'used before declaration' error.
    const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => {
        const newNotification: Notification = {
            ...notification,
            id: `notif-${Date.now()}-${Math.random()}`,
            timestamp: new Date().toISOString(),
            isRead: false,
        };
        setNotifications(prev => [newNotification, ...prev.filter(n => n.message !== newNotification.message)]); // Avoid duplicates
    }, []);

    const synthesizedProgram = useMemo<NationalProgramItem[]>(() => {
        const needsMap = new Map<string, number>();
        for (const need of needs) {
            const key = `${need.dranef}||${need.essence}`;
            needsMap.set(key, (needsMap.get(key) || 0) + need.nbrePlants);
        }

        const stockMap = new Map<string, number>();
        for (const s of stock) {
            if (s.type === StockType.RESIDUEL) {
                const key = `${s.dranef}||${s.espece}`;
                stockMap.set(key, (stockMap.get(key) || 0) + s.quantite);
            }
        }
        
        const allKeys = new Set([...needsMap.keys(), ...stockMap.keys()]);

        return Array.from(allKeys).map(key => {
            const [dranef, espece] = key.split('||');
            const besoinInitial = needsMap.get(key) || 0;
            const existingItem = nationalProgram.find(p => p.dranef === dranef && p.espece === espece);

            return {
                dranef,
                espece,
                besoinInitial,
                stockResiduel: stockMap.get(key) || 0,
                besoinAjuste: existingItem?.besoinAjuste ?? besoinInitial,
                statut: existingItem?.statut ?? 'Non ajusté',
            };
        }).sort((a, b) => a.dranef.localeCompare(b.dranef) || a.espece.localeCompare(b.espece));
    }, [needs, stock, nationalProgram]);

    useEffect(() => {
        // This effect syncs the synthesized program with the state,
        // but preserves adjustments already made.
        const programMap = new Map(nationalProgram.map(p => [`${p.dranef}||${p.espece}`, p]));
        const newSynthesized = synthesizedProgram.map(sp => {
            const existing = programMap.get(`${sp.dranef}||${sp.espece}`);
            return existing ? { ...sp, besoinAjuste: existing.besoinAjuste, statut: existing.statut } : sp;
        });
        setNationalProgram(newSynthesized);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [needs, stock]);

    const handleAdjustProgram = useCallback((dranef: string, rates: AdjustmentRates) => {
        setDranefAdjustmentRates(prev => ({ ...prev, [dranef]: rates }));

        const { attribution, opposition, desistement, ajournement } = rates;
        const lossRate = (opposition + desistement + ajournement) / 100;
        const attributionRate = attribution / 100;
        const netRate = attributionRate * (1 - lossRate);

        setNationalProgram(prev => prev.map(item => {
            if (item.dranef === dranef) {
                return {
                    ...item,
                    besoinAjuste: Math.round(item.besoinInitial * netRate),
                    statut: 'Ajusté',
                };
            }
            return item;
        }));
    }, []);
    
    const handleValidateProgram = useCallback(() => {
        setNationalProgram(prev => prev.map(item => item.statut === 'Ajusté' ? {...item, statut: 'Validé'} : item));
        
        const notifiedDranefs = new Set<string>();
        nationalProgram.forEach(item => {
            if (item.statut === 'Ajusté') {
                notifiedDranefs.add(item.dranef);
            }
        });
        
        notifiedDranefs.forEach(dranef => {
            addNotification({
                message: `Le programme national ajusté pour votre région est validé. Veuillez le consulter et le valider.`,
                type: 'info',
                recipientRole: 'DRANEF',
                recipientDranef: dranef,
            });
        });

    }, [nationalProgram, addNotification]);
    // --- END: State for Programmation Feature ---

    // Add initial subvention BE for consistency with the satisfied sub-3
    useEffect(() => {
        if (!bonsEnlevement.find(be => be.id === 'be-sub-initial')) {
            const initialSubBE: BonEnlevement = {
                id: 'be-sub-initial',
                numBonEnlevement: `BE-SUB-2024-0000`,
                type: 'Subvention',
                demandeSubventionId: 'sub-3',
                subventionDemandeur: 'Commune Oulmès',
                dranefPerimetre: 'Rabat-Salé-Kénitra',
                status: BonEnlevementStatus.VALIDATED,
                etat: BonEnlevementEtat.NOT_SATISFIED,
                besoinPrevu: 500,
                besoinReelDemande: 500,
                dateCreation: new Date(Date.now() - 3600 * 1000 * 24 * 20).toISOString(),
                dateValidation: new Date(Date.now() - 3600 * 1000 * 24 * 19).toISOString(),
                quantiteSortie: 0,
                sources: [{
                    stockItemId: 'stock-8',
                    quantiteAllouee: 500,
                    pepiniere: 'Mamora',
                    numMarcheFourniture: '07/ANEF/2024',
                    stockId: 'T.RSK-MA.07/ANEF/2024(24).N',
                }],
            };
            setBonsEnlevement(prev => [...prev, initialSubBE]);
        }
    }, [bonsEnlevement]); // Run only once

    const visibleNeeds = useMemo(() => {
        if (currentUser.dranef === 'all') return needs;
        return needs.filter(n => n.dranef === currentUser.dranef && (currentUser.dpanef ? n.dpanef === currentUser.dpanef : true));
    }, [needs, currentUser]);

    const visibleStock = useMemo(() => {
        if (currentUser.dranef === 'all') return stock;
        if (currentUser.role === 'Responsable Pépinière') return stock.filter(s => s.pepiniere === currentUser.pepiniere);
        return stock.filter(s => s.dranef === currentUser.dranef);
    }, [stock, currentUser]);
    
    const visibleReceptions = useMemo(() => {
        if (currentUser.dranef === 'all') return receptions;
        return receptions.filter(r => r.dranef === currentUser.dranef);
    }, [receptions, currentUser]);

    const visibleReservations = useMemo(() => {
        if (currentUser.dranef === 'all') return reservations;
        return reservations.filter(r => r.dranef === currentUser.dranef);
    }, [reservations, currentUser]);

    const visibleStockEvaluations = useMemo(() => {
        if (currentUser.dranef === 'all') return stockEvaluations;
        return stockEvaluations.filter(e => e.dranef === currentUser.dranef);
    }, [stockEvaluations, currentUser]);
    
    const visibleBonsEnlevement = useMemo(() => {
        if (currentUser.role === 'Responsable Pépinière') {
            return bonsEnlevement.filter(be => 
                be.status === BonEnlevementStatus.VALIDATED && 
                be.sources.some(s => {
                    const stockItem = stock.find(si => si.id === s.stockItemId);
                    return stockItem?.pepiniere === currentUser.pepiniere;
                })
            );
        }
        if (currentUser.dranef === 'all') return bonsEnlevement;
        return bonsEnlevement.filter(b => b.dranefPerimetre === currentUser.dranef);
    }, [bonsEnlevement, currentUser, stock]);
    
    const visibleBonsSortie = useMemo(() => {
        if (currentUser.role === 'Responsable Pépinière') {
            return bonsSortie.filter(bs => bs.pepiniere === currentUser.pepiniere);
        }
        // Return all bons sortie for central roles to enable calculation in StockTab
        if (currentUser.dranef === 'all') return bonsSortie;
        
        // For DRANEF, find associated bons de sortie via bons d'enlevement
        const dranefBeIds = new Set(bonsEnlevement.filter(be => be.dranefPerimetre === currentUser.dranef).map(be => be.id));
        return bonsSortie.filter(bs => dranefBeIds.has(bs.bonEnlevementId));
    }, [bonsSortie, currentUser, bonsEnlevement]);

    const visibleDemandesSubvention = useMemo(() => {
        if (currentUser.role === 'SSP') return demandesSubvention;
        if (currentUser.role === 'Responsable Pépinière') { // Pépinière should not see demands
             return [];
        }
        return demandesSubvention.filter(d => 
            d.dranef === currentUser.dranef && 
            (currentUser.dpanef ? d.dpanef === currentUser.dpanef : true)
        );
    }, [demandesSubvention, currentUser]);

    const visibleNotifications = useMemo(() => {
        return notifications.filter(n => {
            if (!n.recipientRole && !n.recipientDranef) return true;
            if (currentUser.role === 'SSP' && n.recipientRole === 'SSP') return true;
            if (currentUser.dranef !== 'all' && n.recipientDranef === currentUser.dranef && n.recipientRole === currentUser.role) {
                return true;
            }
            return false;
        });
    }, [notifications, currentUser]);
    
    const updateNeedStatus = (need: Need, newAllocatedQty: number): Need => {
        const updatedNeed = { ...need, allocatedQuantity: newAllocatedQty };
        if (newAllocatedQty >= updatedNeed.nbrePlants) {
            updatedNeed.allocationStatus = 'Totalement affecté';
        } else if (newAllocatedQty > 0) {
            updatedNeed.allocationStatus = 'Partiellement affecté';
        } else {
            updatedNeed.allocationStatus = 'Non affecté';
        }
        return updatedNeed;
    }

    const handleManualReserve = useCallback((allocations: { [stockItemId: string]: number }, needToReserve: Need) => {
        let totalTaken = 0;
        const sources: Reservation['sources'] = [];

        const updatedStock = stock.map(s => {
            const amount = allocations[s.id];
            if (amount > 0) {
                totalTaken += amount;
                sources.push({ stockItemId: s.id, quantityTaken: amount });
                return { ...s, quantiteReservee: s.quantiteReservee + amount };
            }
            return s;
        });

        if (totalTaken > 0) {
            const newReservation: Reservation = {
                id: `res-${needToReserve.id}-${Date.now()}`,
                needId: needToReserve.id,
                dranef: needToReserve.dranef,
                dpanef: needToReserve.dpanef,
                numMarche: needToReserve.numMarche,
                nomPerimetre: needToReserve.nomPerimetre,
                espece: needToReserve.essence,
                besoinReel: needToReserve.nbrePlants,
                totalReserve: totalTaken,
                etat: 'Réservé',
                sources: sources,
                dateReservation: new Date().toISOString(),
            };
            setReservations(prev => [...prev, newReservation]);
            
            setNeeds(prevNeeds => prevNeeds.map(n => 
                n.id === needToReserve.id ? updateNeedStatus(n, n.allocatedQuantity + totalTaken) : n
            ));

            setStock(updatedStock);
        }
    }, [stock]);
    
    const handleCancelReservation = useCallback((reservationId: string, isAutomatic: boolean = false) => {
        const reservationToReverse = reservations.find(r => r.id === reservationId);
        if (!reservationToReverse) return;
    
        if (!isAutomatic && !window.confirm(`Êtes-vous sûr de vouloir annuler cette réservation pour "${reservationToReverse.nomPerimetre}" ?`)) return;
    
        setStock(currentStock => currentStock.map(stockItem => {
            const source = reservationToReverse.sources.find(src => src.stockItemId === stockItem.id);
            if (source) {
                return { ...stockItem, quantiteReservee: stockItem.quantiteReservee - source.quantityTaken };
            }
            return stockItem;
        }));
    
        setNeeds(currentNeeds => currentNeeds.map(n =>
            n.id === reservationToReverse.needId 
            ? updateNeedStatus(n, n.allocatedQuantity - reservationToReverse.totalReserve) 
            : n
        ));
    
        setReservations(currentReservations =>
            currentReservations.map(r => r.id === reservationId ? { ...r, etat: 'Annulé' } : r)
        );
    }, [reservations]);

    useEffect(() => {
        const checkReservations = () => {
            const now = new Date();
            const oneMonthInMillis = 30 * 24 * 60 * 60 * 1000;
            const sevenDaysInMillis = 7 * 24 * 60 * 60 * 1000;

            reservations.forEach(res => {
                if (res.etat === 'Réservé') {
                    const reservationDate = new Date(res.dateReservation);
                    const expiryDate = new Date(reservationDate.getTime() + oneMonthInMillis);
                    const timeDiff = expiryDate.getTime() - now.getTime();

                    if (timeDiff < 0) { // Expired
                        handleCancelReservation(res.id, true);
                        addNotification({
                            message: `La réservation pour ${res.nomPerimetre} a expiré et a été automatiquement annulée.`,
                            type: 'warning',
                            recipientRole: 'SSP',
                        });
                    } else if (timeDiff < sevenDaysInMillis) { // Expiring soon
                        const daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));
                        addNotification({
                            message: `La réservation pour ${res.nomPerimetre} expire dans ${daysRemaining} jour(s).`,
                            type: 'info',
                            recipientRole: 'SSP',
                            linkTo: 'allocation',
                        });
                    }
                }
            });
        };

        const intervalId = setInterval(checkReservations, 60000); // Check every minute
        return () => clearInterval(intervalId);
    }, [reservations, addNotification, handleCancelReservation]);


    const handleMarkAsRead = (notificationId: string) => {
        setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n));
    };

    const handleMarkAllAsRead = () => {
        const visibleIds = new Set(visibleNotifications.map(n => n.id));
        setNotifications(prev => prev.map(n => visibleIds.has(n.id) ? { ...n, isRead: true } : n));
    };

    const handleNotificationClick = (notification: Notification) => {
        if (notification.linkTo) {
            setActiveTab(notification.linkTo);
        }
        handleMarkAsRead(notification.id);
    };

    const handleCreateReception = useCallback((receptionData: Omit<Reception, 'id' | 'status' | 'saisiePar'>) => {
        const newReception: Reception = {
            ...receptionData,
            id: `rec-${Date.now()}`,
            status: ReceptionStatus.PENDING_VERIFICATION,
            saisiePar: currentUser.name,
        };
        setReceptions(prev => [newReception, ...prev].sort((a,b) => new Date(b.dateReception).getTime() - new Date(a.dateReception).getTime()));

        addNotification({
            message: `Nouvelle réception (${receptionData.numMarcheFourniture}) attend votre vérification.`,
            type: 'warning',
            recipientRole: 'SGF',
            recipientDranef: receptionData.dranef,
            linkTo: 'stock-reception',
        });
    }, [currentUser, addNotification]);
    
    const handleUpdateReception = useCallback((updatedReception: Reception) => {
        setReceptions(prev => prev.map(r => r.id === updatedReception.id ? updatedReception : r));
    }, []);

    const handleVerifyReception = useCallback((receptionId: string) => {
        const reception = receptions.find(r => r.id === receptionId);
        if (!reception) return;

        setReceptions(prev => prev.map(r => r.id === receptionId ? {
            ...r,
            status: ReceptionStatus.PENDING_VALIDATION,
            verifiePar: currentUser.name,
        } : r));

        addNotification({
            message: `La réception (${reception.numMarcheFourniture}) attend votre validation.`,
            type: 'warning',
            recipientRole: 'DRANEF',
            recipientDranef: reception.dranef,
            linkTo: 'stock-reception',
        });
    }, [currentUser, receptions, addNotification]);

    const handleRejectReception = useCallback((receptionId: string, reason: string) => {
        setReceptions(prev => prev.map(r => r.id === receptionId ? {
            ...r,
            status: ReceptionStatus.REJECTED,
            rejectionReason: reason,
            verifiePar: r.status === ReceptionStatus.PENDING_VERIFICATION ? currentUser.name : r.verifiePar,
            validePar: r.status === ReceptionStatus.PENDING_VALIDATION ? currentUser.name : r.validePar,
        } : r));
    }, [currentUser]);

    const handleValidateReception = useCallback((receptionId: string) => {
        const reception = receptions.find(r => r.id === receptionId);
        if (!reception) return;

        setReceptions(prev => prev.map(r => r.id === receptionId ? {
            ...r,
            status: ReceptionStatus.VALIDATED,
            validePar: currentUser.name,
        } : r));

        const newStockItems: Omit<StockItem, 'id'>[] = reception.stockItemsProposed.map(item => {
            const anneeLivraison = parseInt(reception.dateReception.split('-')[0], 10);
            return {
                espece: item.nom,
                quantite: item.quantiteLivree,
                quantiteInitiale: item.quantiteLivree,
                type: StockType.NOUVEAU,
                stockId: item.generatedStockId,
                dranef: reception.dranef,
                pepiniere: reception.pepiniere,
                anneeLivraison,
                quantiteReservee: 0,
                numMarcheFourniture: reception.numMarcheFourniture,
            };
        });

        const itemsWithIds = newStockItems.map(item => ({
            ...item,
            id: `stock-${Date.now()}-${Math.random()}`
        }));
        setStock(prev => [...prev, ...itemsWithIds]);
    }, [receptions, currentUser]);

    // Stock Evaluation Handlers
    const handleCreateStockEvaluation = useCallback((evalData: Omit<StockEvaluation, 'id' | 'status' | 'saisiePar'>) => {
        const newEvaluation: StockEvaluation = {
            ...evalData,
            id: `eval-${Date.now()}`,
            status: StockEvaluationStatus.PENDING_VERIFICATION,
            saisiePar: currentUser.name,
        };
        setStockEvaluations(prev => [newEvaluation, ...prev]);

        addNotification({
            message: `Nouvelle évaluation de stock (${evalData.stockItemStockId}) attend votre vérification.`,
            type: 'warning',
            recipientRole: 'DRANEF',
            recipientDranef: evalData.dranef,
            linkTo: 'stock-evaluation',
        });
    }, [currentUser, addNotification]);

    const handleVerifyStockEvaluation = useCallback((evaluationId: string) => {
        const evaluation = stockEvaluations.find(e => e.id === evaluationId);
        if (!evaluation) return;

        setStockEvaluations(prev => prev.map(e => e.id === evaluationId ? {
            ...e,
            status: StockEvaluationStatus.PENDING_VALIDATION,
            verifiePar: currentUser.name,
        } : e));
        
        addNotification({
            message: `L'évaluation (${evaluation.stockItemStockId}) attend votre validation.`,
            type: 'warning',
            recipientRole: 'SSP',
            linkTo: 'stock-evaluation',
        });
    }, [currentUser, stockEvaluations, addNotification]);
    
    const handleRejectStockEvaluation = useCallback((evaluationId: string, reason: string) => {
        setStockEvaluations(prev => prev.map(e => e.id === evaluationId ? {
            ...e,
            status: StockEvaluationStatus.REJECTED,
            rejectionReason: reason,
            verifiePar: e.status === StockEvaluationStatus.PENDING_VERIFICATION ? currentUser.name : e.verifiePar,
            validePar: e.status === StockEvaluationStatus.PENDING_VALIDATION ? currentUser.name : e.validePar,
        } : e));
    }, [currentUser]);

    const handleValidateStockEvaluation = useCallback((evaluationId: string) => {
        const evaluation = stockEvaluations.find(e => e.id === evaluationId);
        if (!evaluation) return;

        setStockEvaluations(prev => prev.map(e => e.id === evaluationId ? {
            ...e,
            status: StockEvaluationStatus.VALIDATED,
            validePar: currentUser.name,
        } : e));
        
        setStock(currentStock =>
            currentStock.map(item => {
                if (item.id === evaluation.stockItemId) {
                    const newQuantity = evaluation.updateType === 'Ajout'
                        ? item.quantite + evaluation.quantity
                        : item.quantite - evaluation.quantity;
                    return { ...item, quantite: newQuantity };
                }
                return item;
            })
        );
    }, [stockEvaluations, currentUser]);

    // Bon d'Enlèvement Handlers
    const handleCreateBonEnlevement = useCallback((reservationId: string, besoinReelDemande: number) => {
        const reservation = reservations.find(r => r.id === reservationId);
        if (!reservation || reservation.etat !== 'Réservé') return;
        
        const need = needs.find(n => n.id === reservation.needId);
        if (!need) return;

        // 1. Update stock reserved quantity
        setStock(currentStock => currentStock.map(stockItem => {
            const source = reservation.sources.find(src => src.stockItemId === stockItem.id);
            if (source) {
                return {
                    ...stockItem,
                    quantiteReservee: stockItem.quantiteReservee - source.quantityTaken,
                };
            }
            return stockItem;
        }));

        // 2. Create the Bon d'Enlèvement
        const sourcesWithDetails = reservation.sources.map(source => {
            const stockItem = stock.find(s => s.id === source.stockItemId);
            return {
                stockItemId: source.stockItemId,
                quantiteAllouee: source.quantityTaken,
                pepiniere: stockItem?.pepiniere || 'N/A',
                numMarcheFourniture: stockItem?.numMarcheFourniture || 'N/A',
                stockId: stockItem?.stockId || 'N/A',
            };
        });

        const newBon: BonEnlevement = {
            id: `be-${Date.now()}`,
            numBonEnlevement: `BE-${new Date().getFullYear()}-${(bonsEnlevement.length + 1).toString().padStart(4, '0')}`,
            type: 'Reboisement',
            reservationId,
            needId: reservation.needId,
            dranefPerimetre: need.dranef,
            status: BonEnlevementStatus.PENDING_VALIDATION,
            etat: BonEnlevementEtat.NOT_SATISFIED,
            besoinPrevu: reservation.totalReserve,
            besoinReelDemande,
            dateCreation: new Date().toISOString(),
            quantiteSortie: 0,
            sources: sourcesWithDetails,
        };
        
        setBonsEnlevement(prev => [newBon, ...prev]);

        // 3. Update reservation status to 'Confirmé' and link the Bon
        setReservations(prev => prev.map(r => r.id === reservationId ? {
            ...r, 
            etat: 'Confirmé', // 'Confirmé' now means a BE has been created for it.
            bonEnlevementId: newBon.id
        } : r));
        
        // 4. Add notification
        addNotification({
            message: `Nouveau bon d'enlèvement (${newBon.numBonEnlevement}) pour ${need.nomPerimetre} attend votre validation.`,
            type: 'warning',
            recipientRole: 'DRANEF',
            recipientDranef: need.dranef,
            linkTo: 'bons-enlevement',
        });
    }, [reservations, needs, stock, bonsEnlevement, addNotification]);

    const handleValidateBonEnlevement = useCallback((bonId: string) => {
        setBonsEnlevement(prev => prev.map(bon => 
            bon.id === bonId ? { ...bon, status: BonEnlevementStatus.VALIDATED, dateValidation: new Date().toISOString() } : bon
        ));
    }, []);
    
    const handleRejectBonEnlevement = useCallback((bonId: string) => {
        setBonsEnlevement(prev => prev.map(bon => 
            bon.id === bonId ? { ...bon, status: BonEnlevementStatus.REJECTED } : bon
        ));
    }, []);
    
    const handleCreateBonSortie = useCallback((bonEnlevementId: string, itemsToSortie: { stockItemId: string; quantite: number; provenance?: string }[], observations: string) => {
        const bonEnlevement = bonsEnlevement.find(be => be.id === bonEnlevementId);
        if (!bonEnlevement || !currentUser.pepiniere) return;

        const totalQuantite = itemsToSortie.reduce((sum, item) => sum + item.quantite, 0);
        if (totalQuantite <= 0) return;

        const itemsWithDetails = itemsToSortie.map(item => {
            const stockItem = stock.find(s => s.id === item.stockItemId);
            return {
                stockItemId: item.stockItemId,
                espece: stockItem?.espece || 'Inconnue',
                quantiteSortie: item.quantite,
                provenance: item.provenance,
            };
        });

        const newBonSortie: BonSortie = {
            id: `bs-${Date.now()}`,
            bonEnlevementId,
            numBonSortie: `BS-${new Date().getFullYear()}-${(bonsSortie.length + 1).toString().padStart(5, '0')}`,
            pepiniere: currentUser.pepiniere,
            dateSortie: new Date().toISOString(),
            items: itemsWithDetails,
            totalQuantiteSortie: totalQuantite,
            observationsPepiniere: observations,
            creePar: currentUser.name,
            status: BonSortieStatus.CREATED,
        };
        setBonsSortie(prev => [newBonSortie, ...prev]);

        setBonsEnlevement(prev => prev.map(be => {
            if (be.id === bonEnlevementId) {
                const newQuantiteSortie = be.quantiteSortie + totalQuantite;
                let newEtat = BonEnlevementEtat.PARTIALLY_SATISFIED;
                if (newQuantiteSortie >= be.besoinReelDemande) {
                    newEtat = BonEnlevementEtat.SATISFIED;
                }
                return { ...be, quantiteSortie: newQuantiteSortie, etat: newEtat };
            }
            return be;
        }));

        setStock(currentStock => {
            const stockCopy = [...currentStock];
            itemsToSortie.forEach(item => {
                const stockIndex = stockCopy.findIndex(s => s.id === item.stockItemId);
                if (stockIndex !== -1) {
                    stockCopy[stockIndex] = {
                        ...stockCopy[stockIndex],
                        quantite: stockCopy[stockIndex].quantite - item.quantite,
                    };
                }
            });
            return stockCopy;
        });
    }, [bonsEnlevement, bonsSortie, currentUser, stock]);
    
    // Subvention Handlers
    const handleCreateDemandeSubvention = useCallback((demandeData: Omit<DemandeSubvention, 'id' | 'status' | 'dateDemande' | 'saisiPar'>) => {
        const newDemande: DemandeSubvention = {
            ...demandeData,
            id: `sub-${Date.now()}`,
            status: DemandeSubventionStatus.EN_COURS,
            dateDemande: new Date().toISOString(),
            saisiPar: currentUser.name,
        };
        setDemandesSubvention(prev => [newDemande, ...prev]);
        addNotification({
            message: `Nouvelle demande de subvention de ${demandeData.demandeur.nomRaisonSociale} reçue.`,
            type: 'info',
            recipientRole: 'DRANEF',
            recipientDranef: demandeData.dranef,
            linkTo: 'subvention',
        });
    }, [currentUser, addNotification]);

    const handleSatisfyDemandeSubvention = useCallback((demandeId: string, allocations: {stockItemId: string, quantite: number, nomEspece: string}[]) => {
        const demande = demandesSubvention.find(d => d.id === demandeId);
        if (!demande) return;

        const totalSatisfait = allocations.reduce((sum, alloc) => sum + alloc.quantite, 0);
        if (totalSatisfait <= 0) return;

        const sourcesWithDetails = allocations.map(alloc => {
            const stockItem = stock.find(s => s.id === alloc.stockItemId);
            return {
                stockItemId: alloc.stockItemId,
                quantiteAllouee: alloc.quantite,
                pepiniere: stockItem?.pepiniere || 'N/A',
                numMarcheFourniture: stockItem?.numMarcheFourniture || 'N/A',
                stockId: stockItem?.stockId || 'N/A',
            };
        });

        const newBon: BonEnlevement = {
            id: `be-sub-${Date.now()}`,
            numBonEnlevement: `BE-SUB-${new Date().getFullYear()}-${(bonsEnlevement.length + 1).toString().padStart(4, '0')}`,
            type: 'Subvention',
            demandeSubventionId: demande.id,
            subventionDemandeur: demande.demandeur.nomRaisonSociale,
            dranefPerimetre: demande.dranef,
            status: BonEnlevementStatus.PENDING_VALIDATION,
            etat: BonEnlevementEtat.NOT_SATISFIED,
            besoinPrevu: totalSatisfait,
            besoinReelDemande: totalSatisfait,
            dateCreation: new Date().toISOString(),
            quantiteSortie: 0,
            sources: sourcesWithDetails,
        };

        setBonsEnlevement(prev => [newBon, ...prev]);

        setDemandesSubvention(prev => prev.map(d => {
            if (d.id === demandeId) {
                return {
                    ...d,
                    status: DemandeSubventionStatus.SATISFAITE,
                    dateTraitement: new Date().toISOString(),
                    traitePar: currentUser.name,
                    totalSatisfait,
                    bonEnlevementId: newBon.id,
                    essencesSatisfaites: allocations.map(alloc => {
                        const stockItem = stock.find(s => s.id === alloc.stockItemId);
                        return {
                            nom: alloc.nomEspece,
                            nombre: alloc.quantite,
                            sourceStockItemId: alloc.stockItemId,
                            sourceStockId: stockItem?.stockId || 'N/A',
                        };
                    })
                };
            }
            return d;
        }));

        addNotification({
            message: `Bon d'enlèvement (Subvention) ${newBon.numBonEnlevement} pour ${demande.demandeur.nomRaisonSociale} attend votre validation.`,
            type: 'warning',
            recipientRole: 'DRANEF',
            recipientDranef: demande.dranef,
            linkTo: 'subvention',
        });
    }, [demandesSubvention, stock, bonsEnlevement, currentUser, addNotification]);

    const handleRejectDemandeSubvention = useCallback((demandeId: string, reason: string) => {
        setDemandesSubvention(prev => prev.map(d => 
            d.id === demandeId ? {
                ...d,
                status: DemandeSubventionStatus.REJETEE,
                rejectionReason: reason,
                dateTraitement: new Date().toISOString(),
                traitePar: currentUser.name,
            } : d
        ));
    }, [currentUser]);

    const handleCancelDemandeSubvention = useCallback((demandeId: string) => {
        setDemandesSubvention(prev => prev.map(d => 
            d.id === demandeId ? {
                ...d,
                status: DemandeSubventionStatus.ANNULEE,
                dateTraitement: new Date().toISOString(),
                traitePar: currentUser.name,
            } : d
        ));
    }, [currentUser]);
    
    const reboisementBonsEnlevement = useMemo(() => visibleBonsEnlevement.filter(be => be.type === 'Reboisement'), [visibleBonsEnlevement]);
    const reboisementReservations = useMemo(() => visibleReservations.filter(res => {
        const bon = bonsEnlevement.find(be => be.id === res.bonEnlevementId);
        return !bon || bon.type === 'Reboisement';
    }), [visibleReservations, bonsEnlevement]);


    const TABS_CONFIG = [
        { key: 'programmation', label: 'Programmation', icon: <SitemapIcon className="h-5 w-5"/>, roles: ['SSP'] },
        { key: 'allocation', label: 'Péréquation', icon: <CalculatorIcon className="h-5 w-5"/>, roles: ['SSP', 'DRANEF', 'SGF', 'DPANEF', 'CGF'] },
        { key: 'subvention', label: 'Subvention', icon: <HandshakeIcon className="h-5 w-5"/>, roles: ['SSP', 'DRANEF', 'SGF', 'DPANEF', 'CGF', 'Responsable Pépinière'] },
        { key: 'bons-enlevement', label: "Bons d'Enlèvement", icon: <ClipboardCheckIcon className="h-5 w-5"/>, roles: ['SSP', 'DRANEF'] },
        { key: 'bons-sortie', label: "Bons de Sortie", icon: <BoxArrowOutIcon className="h-5 w-5"/>, roles: ['Responsable Pépinière'] },
        { key: 'stock-reception', label: 'Réception Stock', icon: <TruckIcon className="h-5 w-5"/>, roles: ['SSP', 'DRANEF', 'SGF', 'DPANEF', 'CGF'] },
        { key: 'stock-evaluation', label: 'Évaluation Stock', icon: <UpdateIcon className="h-5 w-5"/>, roles: ['SSP', 'DRANEF', 'SGF', 'DPANEF', 'CGF'] },
        { key: 'needs', label: 'Besoins', icon: <TreeIcon className="h-5 w-5"/>, roles: ['SSP', 'DRANEF', 'SGF', 'DPANEF', 'CGF'] },
        { key: 'stock', label: 'Stock', icon: <WarehouseIcon className="h-5 w-5"/>, roles: ['SSP', 'DRANEF', 'SGF', 'DPANEF', 'CGF', 'Responsable Pépinière'] },
        { key: 'tdc', label: 'TDC', icon: <TDCIcon className="h-5 w-5"/>, roles: ['SSP', 'DRANEF', 'SGF', 'DPANEF', 'CGF'] },
    ];
    const availableTabs = TABS_CONFIG.filter(tab => tab.roles.includes(currentUser.role));

    useEffect(() => {
        const availableTabKeys = availableTabs.map(t => t.key);
        if (!availableTabKeys.includes(activeTab)) {
            setActiveTab(availableTabKeys[0] as Tab);
        }
    }, [currentUser, activeTab, availableTabs]);

    const TabButton = ({ tab, label, icon }: { tab: Tab; label: string; icon: React.ReactNode }) => (
        <button
            onClick={() => setActiveTab(tab)}
            className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-all duration-300 ease-in-out transform hover:-translate-y-0.5 ${
                activeTab === tab 
                ? 'bg-emerald-600 text-white shadow-lg' 
                : 'text-slate-600 hover:bg-slate-200'
            }`}
        >
            {icon}
            <span>{label}</span>
        </button>
    );

    return (
        <div className="min-h-screen bg-slate-100 text-slate-800">
            <header className="bg-white shadow-md sticky top-0 z-40">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center space-x-3">
                            <div className="bg-emerald-600 p-2 rounded-full">
                                <TreeIcon className="h-6 w-6 text-white" />
                            </div>
                            <h1 className="text-xl font-bold text-slate-800">Gestion de Reboisement</h1>
                        </div>
                        <div className="flex items-center space-x-4">
                            <nav className="flex space-x-2 bg-slate-100 p-1 rounded-lg">
                                {availableTabs.map(tab => (
                                    <TabButton key={tab.key} tab={tab.key as Tab} label={tab.label} icon={tab.icon} />
                                ))}
                            </nav>
                            <Notifications
                                notifications={visibleNotifications}
                                onNotificationClick={handleNotificationClick}
                                onMarkAsRead={handleMarkAsRead}
                                onMarkAllAsRead={handleMarkAllAsRead}
                            />
                             <div className="flex items-center space-x-2">
                                <UserIcon className="h-5 w-5 text-slate-500" />
                                <select 
                                    value={currentUser.id} 
                                    onChange={e => setCurrentUser(users.find(u => u.id === e.target.value)!)}
                                    className="text-sm border-slate-300 rounded-md py-1 pl-2 pr-8 focus:ring-emerald-500 focus:border-emerald-500"
                                >
                                    {users.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div key={activeTab} className="animate-fadeIn">
                    {activeTab === 'programmation' && <ProgrammationTab program={nationalProgram} defaultRates={defaultAdjustmentRates} dranefRates={dranefAdjustmentRates} onAdjust={handleAdjustProgram} onValidate={handleValidateProgram} />}
                    {activeTab === 'needs' && <NeedsTab needs={visibleNeeds} setNeeds={setNeeds} />}
                    {activeTab === 'stock' && <StockTab stock={visibleStock} setStock={setStock} bonsSortie={bonsSortie} bonsEnlevement={bonsEnlevement} />}
                    {activeTab === 'allocation' && <AllocationTab needs={visibleNeeds} stock={stock} reservations={reboisementReservations} onManualReserve={handleManualReserve} onCancelReservation={handleCancelReservation} currentUser={currentUser} />}
                    {activeTab === 'subvention' && <SubventionTab currentUser={currentUser} demandes={visibleDemandesSubvention} stock={stock.filter(s => s.type === StockType.RESIDUEL)} allStock={stock} bonsEnlevement={visibleBonsEnlevement} bonsSortie={visibleBonsSortie} onCreateDemande={handleCreateDemandeSubvention} onSatisfyDemande={handleSatisfyDemandeSubvention} onRejectDemande={handleRejectDemandeSubvention} onCancelDemande={handleCancelDemandeSubvention} onValidateBonEnlevement={handleValidateBonEnlevement} onRejectBonEnlevement={handleRejectBonEnlevement} onCreateBonSortie={handleCreateBonSortie} />}
                    {activeTab === 'bons-enlevement' && <BonEnlevementTab currentUser={currentUser} reservations={reboisementReservations} needs={needs} stock={stock} bonsEnlevement={reboisementBonsEnlevement} onCreateBonEnlevement={handleCreateBonEnlevement} onValidateBonEnlevement={handleValidateBonEnlevement} onRejectBonEnlevement={handleRejectBonEnlevement} />}
                    {activeTab === 'bons-sortie' && <BonSortieTab currentUser={currentUser} bonsEnlevement={reboisementBonsEnlevement} bonsSortie={visibleBonsSortie} onCreateBonSortie={handleCreateBonSortie} needs={needs} stock={stock} />}
                    {activeTab === 'stock-reception' && <ReceptionTab currentUser={currentUser} receptions={visibleReceptions} onCreateReception={handleCreateReception} onUpdateReception={handleUpdateReception} onVerifyReception={handleVerifyReception} onRejectReception={handleRejectReception} onValidateReception={handleValidateReception} />}
                    {activeTab === 'stock-evaluation' && <StockEvaluationTab currentUser={currentUser} stock={visibleStock} evaluations={visibleStockEvaluations} onCreateEvaluation={handleCreateStockEvaluation} onVerifyEvaluation={handleVerifyStockEvaluation} onRejectEvaluation={handleRejectStockEvaluation} onValidateEvaluation={handleValidateStockEvaluation} />}
                    {activeTab === 'tdc' && <TDCTab needs={visibleNeeds} stock={visibleStock} reservations={visibleReservations} />}
                </div>
            </main>
        </div>
    );
};

export default App;
