import { Injectable } from '@angular/core';

export type TimelineResource = 'education' | 'experience';
export type PortfolioResource = 'project' | TimelineResource;
export type PortfolioDocument = { id: string } & Record<string, unknown>;

interface Project {
  id: string;
  name: string;
  description: string;
  image: string;
  link: string;
  tags: string;
}

interface TimelineEntry {
  id: string;
  title: string;
  organization: string;
  link: string;
  image: string;
  detail: string;
  start: string;
  end: string;
  description: string;
}

function text(value: unknown): string {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function webUrl(value: unknown): string {
  const url = text(value);
  return /^(https?:\/\/[^/\s]+|\/(?!\/))/i.test(url) ? url : '';
}

@Injectable({
  providedIn: 'root'
})
export class FbService {
  getData(resource: 'project'): Promise<Project[]>;
  getData(resource: TimelineResource): Promise<TimelineEntry[]>;
  async getData(resource: PortfolioResource): Promise<Project[] | TimelineEntry[]> {
    const { readPortfolio } = await import('./portfolio-data');
    const documents = await readPortfolio(resource);

    if (resource === 'project') {
      return documents.map(item => ({
        id: item.id,
        name: text(item.name),
        description: text(item.description),
        image: webUrl(item.image),
        link: webUrl(item.link),
        tags: Array.isArray(item.tags) ? item.tags.map(text).join(',') : text(item.tags)
      }));
    }

    const education = resource === 'education';
    return documents.map(item => ({
      id: item.id,
      title: text(education ? item.degree : item.job),
      organization: text(education ? item.school : item.company),
      link: webUrl(education ? item.school_webpage : item.company_webpage),
      image: webUrl(education ? item.school_image : item.company_image),
      detail: text(education ? item.field_of_study : item.company_location),
      start: text(education ? item.year_start : item.date_start),
      end: text(education ? item.year_end : item.date_end),
      description: text(education ? item.description : item.job_description)
    }));
  }
}
