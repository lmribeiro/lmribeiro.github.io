import { vi } from 'vitest';
import { FbService } from './fb.service';
import { readPortfolio } from './portfolio-data';

const firestore = vi.hoisted(() => ({
  getFirestore: vi.fn().mockReturnValue('database'),
  collection: vi.fn().mockReturnValue('collection'),
  orderBy: vi.fn().mockReturnValue('order'),
  query: vi.fn().mockReturnValue('query'),
  getDocs: vi.fn()
}));

vi.mock('firebase/app', () => ({ initializeApp: vi.fn() }));
vi.mock('firebase/firestore/lite', () => firestore);

describe('readPortfolio', () => {
  it('orders the requested collection by position and preserves Firestore document IDs', async () => {
    firestore.getDocs.mockResolvedValueOnce({
      docs: [
        { id: 'b', data: () => ({ id: 'old', job: 'First' }) },
        { id: 'a', data: () => ({ job: 'Second' }) }
      ]
    });

    expect(await readPortfolio('experience')).toEqual([
      { id: 'b', job: 'First' },
      { id: 'a', job: 'Second' }
    ]);
    expect(firestore.collection).toHaveBeenCalledWith('database', 'experience');
    expect(firestore.orderBy).toHaveBeenCalledWith('position');
    expect(firestore.query).toHaveBeenCalledWith('collection', 'order');
    expect(firestore.getDocs).toHaveBeenCalledWith('query');
  });

  it('propagates read failures so the section can offer a retry', async () => {
    const error = new Error('Offline');
    firestore.getDocs.mockRejectedValueOnce(error);

    await expect(readPortfolio('project')).rejects.toBe(error);
  });
});

describe('FbService', () => {
  const service = new FbService();

  it('reads the published project fields and formats the tags', async () => {
    firestore.getDocs.mockResolvedValueOnce({
      docs: [{ id: 'one', data: () => ({ name: 'Example project', tags: ['Web', 'Mobile'] }) }]
    });

    const projects = await service.getData('project');

    expect(firestore.collection).toHaveBeenLastCalledWith('database', 'project');
    expect(projects[0]).toMatchObject({ name: 'Example project', tags: 'Web,Mobile' });
  });

  it('maps degrees and jobs to the same timeline fields', async () => {
    firestore.getDocs.mockResolvedValueOnce({
      docs: [{ id: 'one', data: () => ({ degree: 'Example degree', school: 'Sample university' }) }]
    });
    const education = await service.getData('education');

    firestore.getDocs.mockResolvedValueOnce({
      docs: [{ id: 'two', data: () => ({ job: 'Example role', company: 'Sample company' }) }]
    });
    const experience = await service.getData('experience');

    expect(education[0]).toMatchObject({ title: 'Example degree', organization: 'Sample university' });
    expect(experience[0]).toMatchObject({ title: 'Example role', organization: 'Sample company', link: '' });
  });
});
