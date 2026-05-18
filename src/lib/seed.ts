import { collection, addDoc, getDocs, query, limit, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from './firebase';

const SEED_DATA = [
  { name: 'Ismail Gonzalez', company: 'Worx1HR', email: 'ismail@worx1hr.com' },
  { name: 'Adnan Faruqi', company: 'Apex Hair Resto', email: 'adnan@apexhair.com' },
  { name: 'Kaleiga Spiecinger', company: 'Spice Insurance', email: 'kaleiga@spice.com' },
  { name: 'John Lamb', company: 'Insurance Adjuster', email: 'john@adjuster.com' },
  { name: 'David Inglesbu', company: 'iTrip', email: 'david@itrip.com' },
  { name: 'Hugh Caio', company: '3 Cord Solutions', email: 'hugh@3cord.com' }
];

export async function seedInitialData() {
  const leadsRef = collection(db, 'leads');
  const snapshot = await getDocs(query(leadsRef, limit(1)));

  if (snapshot.empty) {
    console.log('Seeding initial data...');
    for (const data of SEED_DATA) {
      await addDoc(leadsRef, {
        ...data,
        status: 'new',
        value: Math.floor(Math.random() * 50000) + 10000,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        notes: 'Imported from initial consulting pool.'
      });
    }
    console.log('Seeding complete.');
  }
}
