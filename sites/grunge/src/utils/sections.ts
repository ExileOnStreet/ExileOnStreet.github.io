import { getCollection } from "astro:content";
import profile from "@profile";
import about from "../data/about";

export async function getProjects() {
    const projects = await getCollection("projects", ({ data }) => !data.draft);
    return projects.sort((a, b) => a.data.order - b.data.order || b.data.year.localeCompare(a.data.year));
}

export interface Section {
    id: string;
    title: string;
    visible: boolean;
}

export async function getSections(): Promise<Section[]> {
    const projects = await getProjects();
    return [
        { id: "about", title: "About", visible: about.intro.length > 0 },
        { id: "interests", title: "Interests", visible: about.interests.length > 0 },
        { id: "news", title: "News", visible: about.news.length > 0 },
        { id: "education", title: "Education", visible: about.education.length > 0 },
        { id: "experience", title: "Experience", visible: about.experience.length > 0 },
        { id: "publications", title: "Publications", visible: about.publications.length > 0 },
        { id: "projects", title: "Projects", visible: projects.length > 0 },
        { id: "contact", title: "Contact", visible: Boolean(profile.email || profile.socials.length || about.cv) },
    ];
}

export async function getVisibleSections(): Promise<Section[]> {
    return (await getSections()).filter((section) => section.visible);
}
