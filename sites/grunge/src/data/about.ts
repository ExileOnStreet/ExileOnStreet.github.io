import data from "@about";

export interface ResumeEntry {
    title: string;
    place: string;
    period: string;
    text: string;
}

export interface LinkEntry {
    label: string;
    url: string;
}

export interface Publication {
    title: string;
    authors: string;
    venue: string;
    year: string;
    text: string;
    links: LinkEntry[];
}

export interface NewsItem {
    date: string;
    text: string;
}

export interface About {
    intro: string[];
    interests: string[];
    news: NewsItem[];
    education: ResumeEntry[];
    experience: ResumeEntry[];
    publications: Publication[];
    cv: string;
}

const about = data as unknown as About;

export default about;
