import { initializeApp } from 'firebase/app';
import { collection, getDocs, getFirestore, orderBy, query } from 'firebase/firestore/lite';
import { environment } from '../../../environments/environment';
import type { PortfolioDocument, PortfolioResource } from './fb.service';

const db = getFirestore(initializeApp(environment.firebaseConfig));

export async function readPortfolio(resource: PortfolioResource): Promise<PortfolioDocument[]> {
  const snapshot = await getDocs(query(collection(db, resource), orderBy('position')));
  return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
}
