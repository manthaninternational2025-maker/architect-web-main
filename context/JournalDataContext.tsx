"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { companyInfo as defaultCompanyInfo } from "@/data/companyInfo";
import { resources as defaultResources } from "@/data/resources";
import {
  saveArticlePdfToIdb,
  getAllArticlePdfsFromIdb,
  deleteArticlePdfFromIdb,
} from "@/utils/pdfStorage";

// Types
export interface JournalSettings {
  journalTitle: string;
  shortTitle: string;
  issn: string;
  publisher: string;
  frequency: string;
  editorInChief: string;
  email: string;
  address: string;
  website: string;
  impactFactor: string;
  subject: string;
  language: string;
  startingYear: string;
  plagiarismTool: string;
  publicationFormat?: string;
  phoneNo?: string;
  mobileNo?: string;
  googleDriveWebhookUrl?: string;
  googleDriveEmail?: string;
}

export interface AnnouncementData {
  active: boolean;
  badge: string;
  text: string;
  deadline: string;
  contactEmail: string;
}

export interface HomepageData {
  callForPapersHeadline: string;
  callForPapersDeadline: string;
  callForPapersEmail: string;
  callForPapersActive: boolean;
  introP1: string;
  introP2: string;
  aboutText: string;
  policyText: string;
}

export interface ArticleItem {
  id: number;
  title: string;
  authors: string;
  volume: string;
  issue: string;
  date: string;
  status: string;
  doi: string;
  abstract: string;
  views: number;
  downloads: number;
  pages?: string;
  keywords?: string;
  category?: string;
  fileName?: string;
  fileSize?: string;
  fileData?: string;
  pdfUrl?: string;
}

export interface IssueItem {
  id: number;
  volume: string;
  issue: string;
  period: string;
  publicationDate: string;
  status: string;
  articlesCount: number;
  theme: string;
  pdfUrl?: string;
}

export interface EditorialMember {
  id: number;
  name: string;
  role: string; // Journal Editorial Role (e.g. Editor-in-Chief, Associate Editor)
  designation?: string; // Academic Post (e.g. Assistant Professor, Professor)
  affiliation: string;
  email: string;
  specialization?: string;
  photoUrl?: string;
  photoData?: string;
  bio?: string;
  orcid?: string;
  phone?: string;
  websiteUrl?: string; // Official Academic / Faculty Profile Link
}

export interface AuthorInstructionsData {
  manuscriptScope: string;
  abstractWordLimit: string;
  keywordsLimit: string;
  formattingFont: string;
  citationStyle: string;
  plagiarismThreshold: string;
  apcPolicy: string;
  checklistItems: string[];
}

export interface PublicationEthicsData {
  authorshipCriteria: string;
  peerReviewPolicy: string;
  plagiarismProtocol: string;
  conflictOfInterest: string;
  retractionPolicy: string;
  humanEthics: string;
  authorResponsibilities?: string[];
  editorResponsibilities?: string[];
  reviewerResponsibilities?: string[];
  publisherResponsibilities?: string[];
}

export interface ContactData {
  officeAddress: string;
  editorialEmail: string;
  publisherEmail: string;
  helplinePhone: string;
  officeHours: string;
  responseTime: string;
}

export interface SidebarConfigData {
  showEditorialPolicies: boolean;
  showCoverBox: boolean;
  coverBoxTitle: string;
  coverBoxIssn: string;
  coverBoxUrl: string;
  coverPageHeading?: string;
  coverImageUrl?: string;
  showManuscriptStatus: boolean;
  manuscriptStatusText: string;
  manuscriptStatusLink: string;
  showPlagiarismRemovalServices?: boolean;
  plagiarismRemovalServicesText?: string;
  plagiarismRemovalServicesLink?: string;
  showCreativeCommons: boolean;
  ccLicenseText: string;
  showPlagiarismRemoverOnline?: boolean;
  plagiarismRemoverOnlineText?: string;
  plagiarismRemoverOnlineLink?: string;
  showImpactFactor: boolean;
  impactFactorValue: string;
  showSearchBar: boolean;
}

export interface MessageItem {
  id: number;
  sender: string;
  email: string;
  subject: string;
  date: string;
  isRead: boolean;
  content: string;
  whatsapp?: string;
  phone?: string;
  trackingId?: string;
  submissionType?: string;
  manuscriptFileUrl?: string;
  manuscriptFileName?: string;
  manuscriptFileSize?: string;
  manuscriptFileData?: string;
  undertakingFileUrl?: string;
  undertakingFileName?: string;
  undertakingFileSize?: string;
  undertakingFileData?: string;
  driveStatus?: string;
  googleDriveFileUrl?: string;
}

interface JournalDataContextType {
  settings: JournalSettings;
  updateSettings: (newSettings: Partial<JournalSettings>) => void;
  announcement: AnnouncementData;
  updateAnnouncement: (newAnn: Partial<AnnouncementData>) => void;
  homepage: HomepageData;
  updateHomepage: (newData: Partial<HomepageData>) => void;
  articles: ArticleItem[];
  addArticle: (art: Omit<ArticleItem, "id" | "views" | "downloads">) => void;
  updateArticle: (art: ArticleItem) => void;
  deleteArticle: (id: number) => void;
  reorderArticles: (newArticles: ArticleItem[]) => void;
  issues: IssueItem[];
  addIssue: (iss: Omit<IssueItem, "id" | "articlesCount">) => void;
  updateIssue: (iss: IssueItem) => void;
  deleteIssue: (id: number) => void;
  members: EditorialMember[];
  addMember: (m: Omit<EditorialMember, "id">) => void;
  updateMember: (m: EditorialMember) => void;
  deleteMember: (id: number) => void;
  reorderMembers: (newMembers: EditorialMember[]) => void;
  instructions: AuthorInstructionsData;
  updateInstructions: (data: Partial<AuthorInstructionsData>) => void;
  ethics: PublicationEthicsData;
  updateEthics: (data: Partial<PublicationEthicsData>) => void;
  contact: ContactData;
  updateContact: (data: Partial<ContactData>) => void;
  sidebarConfig: SidebarConfigData;
  updateSidebarConfig: (data: Partial<SidebarConfigData>) => void;
  messages: MessageItem[];
  addMessage: (msg: Omit<MessageItem, "id" | "date" | "isRead">) => void;
  toggleMessageRead: (id: number) => void;
  deleteMessage: (id: number) => void;
  resetToDefaults: () => Promise<void> | void;
  saveAllLive: (overrides?: Record<string, any>) => Promise<boolean>;
  persistentCloud: boolean | null;
}

const JournalDataContext = createContext<JournalDataContextType | undefined>(undefined);

// Storage Keys
const K_SETTINGS = "manthan_live_settings";
const K_ANNOUNCE = "manthan_live_announcement";
const K_HOMEPAGE = "manthan_live_homepage";
const K_ARTICLES = "manthan_live_articles";
const K_ISSUES = "manthan_live_issues";
const K_MEMBERS = "manthan_live_members";
const K_INSTRUCT = "manthan_live_instructions";
const K_ETHICS = "manthan_live_ethics";
const K_CONTACT = "manthan_live_contact";
const K_SIDEBAR = "manthan_live_sidebar";
const K_MESSAGES = "manthan_live_messages";
const K_VERSION = "manthan_live_version";

// Defaults
const initialSettings: JournalSettings = {
  journalTitle: "Manthan: International Multidisciplinary Journal of Social Inquiry",
  shortTitle: "Manthan IMJSI",
  issn: "Under Process (Online)",
  publisher: "Impulse Research Work",
  frequency: "Quarterly",
  editorInChief: "Dr. Deepak Setia",
  startingYear: "2026",
  subject: "Social Sciences",
  language: "Multiple Language",
  publicationFormat: "Online",
  phoneNo: "+91 8527231973",
  email: "manthaninternational2025@gmail.com",
  mobileNo: "+91 8527231973",
  website: "https://manthanjournal.com",
  address: "Happy Monga House, 33 and Satpal Wali Gali, Kalanwali, District Sirsa, Haryana – 125201, India",
  plagiarismTool: "PlagiarismCheckerX / Turnitin / Drillbit",
  impactFactor: "xxxx*",
};

const initialAnnouncement: AnnouncementData = {
  active: true,
  badge: "Call for Papers",
  text: "Volume 1, Issue 2 (August 2026) submissions open. Submit original papers by 15 August 2026.",
  deadline: "15 August 2026",
  contactEmail: defaultCompanyInfo.email,
};

const initialHomepage: HomepageData = {
  callForPapersHeadline: "Call for Papers: Volume 1, Issue 2 (August 2026)",
  callForPapersDeadline: "15 August 2026",
  callForPapersEmail: defaultCompanyInfo.email,
  callForPapersActive: true,
  introP1: `${defaultCompanyInfo.journalTitle} (ISSN: ${defaultCompanyInfo.issn}) is an open access peer reviewed refereed journal.`,
  introP2: `The aim of ${defaultCompanyInfo.journalTitle} (ISSN: ${defaultCompanyInfo.issn}) is to encourage scientists, academicians and students to publish their experimental and theoretical details. It provides an advanced knowledge platform for the Social Sciences, Humanities, Management, Commerce, Education & Multidisciplinary Research professionals.`,
  aboutText: `${defaultCompanyInfo.journalTitle}, refereed, peer reviewed, open access journal. Researches in the field of humanities, social science, Community and Consumer Sciences, Economics, Political Science, Geography, Philosophy, History, Humanity and Languages concerning with social science, Anthropological, Behavioral Sciences, Sociology, Journalism and Role of Media in social science. Educational Sciences: For School Students, Women, Village and Society, Commerce, Law and Management related with humanities and social science.`,
  policyText: "The journal publishes original research papers, review articles, case studies, and book reviews adhering to rigorous peer-review and ethical publishing standards. Authors must ensure all cited works are acknowledged properly.",
};

const initialArticlesList: ArticleItem[] = [
  {
    id: 1,
    title: "The Evolution of Family Structures in Contemporary Chinese Society: A Contemporary Analysis",
    authors: "Mr. Mohit Singh, Research Scholar Department of Continuing Education & Extension, University of Delhi (DCEE, DU)",
    volume: "Volume 1",
    issue: "Issue 1",
    date: "November 2026",
    status: "Published",
    doi: "10.5281/imjsi.2026.01.01",
    abstract: "In this research explore the developmental features of today’s Chinese families, to be able to discern the patterns and relation of these changes. The quantitative data from this research comes from a cross section of national surveys while the qualitative data comes from interviews. Some of the research findings point to changes of size and composition, and values of families that are as a result of urbanization, economic liberalization, and changing culture. The research reveals the culture of a reduction in engaging norms while reporting advancements in the diversity of the family systems. Implication of the research has some important implications for future social policies as well as future cultural practices in relation to contemporary families and child rearing. The following facts, in sum, are enough to prove that the main structure of the traditional Chinese family, in the pure pattern, is not the so-called modern family originating in Western Europe. It is worth noting that undoubtedly one of the most noticeable features of a typical Chinese family is family line ancestorism. Ultimately, this research contributes to broader sociological discourse on family structures in transitioning societies, offering insights into the complex interplay of economic, cultural, and policy factors shaping familial relationships in modern China.",
    pages: "pp. 1-4",
    keywords: "Chinese family, family structure, social change, modern families, urbanization, one-child policy, intergenerational ties, marriage trends, gender roles, family evolution",
    category: "Social Sciences",
    fileName: "Mr. Mohit Singh.pdf",
    fileSize: "510 KB",
    pdfUrl: "/articles/01-mr-mohit-singh.pdf",
    views: 240,
    downloads: 18,
  },
  {
    id: 2,
    title: "Ethics and Governance in Ancient China: The Intellectual Legacies of Confucius, Laozi, Mozi, and Han Feizi",
    authors: "Anchal Gautam, Research Scholar, Department of East Asian Studies, University of Delhi",
    volume: "Volume 1",
    issue: "Issue 1",
    date: "November 2026",
    status: "Published",
    doi: "10.5281/imjsi.2026.01.02",
    abstract: "Ethics and governance structures of ancient China were formed through the intellectual traditions established by Confucius and Laozi together with Mozi and Han Feizi. The intellectual movement led to four distinct philosophical traditions that influenced the mechanism of governance and moral beliefs in ancient China. This research investigates their intellectual inheritances by examining the contrasts and supportive roles their ethical and governance approaches brought to traditional Chinese governmental thinking. This research investigates the principles of benevolence and hierarchical harmony in Confucianism in addition to the naturalistic and non-interventionist governance of Daoism and the utilitarian and egalitarian principles of Mohism and the authoritarian law-based system of Legalism. A comparative historical analysis studies both primary texts from the Analects, Dao De Jing, Mozi, and Han Feizi as well as secondary scholarly interpretations to derive its findings. The study demonstrates that Confucianism fostered leadership through moral authority, yet Daoism emphasized keeping public involvement to a minimum, while Mohism promoted equality under meritocracy along with universal love, yet Legalism pursued strict enforcement of laws by centralized control. The ancient Chinese ideologies developed governments during antiquity and continue to impact contemporary political philosophy today. The analysis demonstrates that such philosophical approaches provide useful knowledge, which enhances modern discourse about governance as well as ethical standards and leadership within authoritarian and meritocratic systems.",
    pages: "pp. 5-9",
    keywords: "Galwan Valley clash, Line of Actual Control (LAC), Geopolitical dynamics, Confidence-building initiatives",
    category: "Social Sciences",
    fileName: "Anchal Gautam.pdf",
    fileSize: "819 KB",
    pdfUrl: "/articles/02-anchal-gautam.pdf",
    views: 315,
    downloads: 24,
  },
  {
    id: 3,
    title: "Reinterpreting Tradition: Gan Yang’s Intellectual Legacy and China’s Modernization Debate",
    authors: "Ashish Giri, Faculty in Sri Venkateswara College, University of Delhi",
    volume: "Volume 1",
    issue: "Issue 1",
    date: "November 2026",
    status: "Published",
    doi: "10.5281/imjsi.2026.01.03",
    abstract: "The Chinese intellectual landscape recognizes Gan Yang as a prominent figure because of his dedication to reinterpreting traditional values through a modernized perspective. The author evaluates Gan Yang's intellectual heritage, specifically about China's ongoing discussion about modernization. Gan Yang maintains that modernization requires adopting elements from Confucianism combined with socialism and current trends into his “Triple Synthesis” concept. Gan Yang creates an alternative modernized society through his examination of Western politics and traditional Chinese heritage while promoting cultural preservation and national autonomy. This research study employs qualitative methodology to examine his principal works while examining the growth of his scholarly beliefs and their influence on current governance, economic development, and national identity fields. Research by Gan Yang demonstrates that his reinterpretation of traditional values defeats standard modernization concepts with a Chinese framework that supports the political and economic plans of the nation. The academic community and policy world have adopted his intellectual work, which demonstrates how traditional philosophies guide modern Chinese ideological development. Gan Yang takes a central position in modernization theory research because his intellectual contributions provide contemporary direction to Chinese development models that uphold national philosophical foundations.",
    pages: "pp. 10-15",
    keywords: "Gan Yang, Chinese tradition, modernization debate, intellectual legacy, political philosophy, Confucianism, modern China, cultural revival, reform discourse, Chinese thought",
    category: "Social Sciences",
    fileName: "Ashish Giri.pdf",
    fileSize: "725 KB",
    pdfUrl: "/articles/03-ashish-giri.pdf",
    views: 420,
    downloads: 32,
  },
  {
    id: 4,
    title: "The Dao of Governance: Laozi’s Political Philosophy and Its Contemporary Relevance",
    authors: "Mr. Mohit, Assistant Professor in Satyawati College, University of Delhi",
    volume: "Volume 1",
    issue: "Issue 1",
    date: "November 2026",
    status: "Published",
    doi: "10.5281/imjsi.2026.01.04",
    abstract: "The Dao De Jing by Laozi explains his political worldview using the core concepts of Dao (the Way), Wu Wei (non-interference), and De (virtue) for governing. Laozi takes a different approach from standard political theories because he supports an organic, minimalistic governance model under which leaders operate with humble, natural conduct while respecting the natural order. This paper explores Laozi's basic leadership principles as explained in his work Dao De Jing, where rulers exercise passive influence to create harmony rather than employ coercive methods. This paper understands Laozi's philosophy through modern political systems, sustainable governance, and diplomatically applicable approaches. Daoist principles back modern trends that advocate decentralization and promote sustainability while seeking minimal government regulations. The current use and constraints of Daoist governance practices emerge through examinations based on traditional political management experiences from the East and West. This paper asserts that Laozi's principles establish a necessary opposition to state control and bureaucratic complexity despite critics who link non-intervention to inefficiency and disorder. This study evaluates Laozi’s wisdom through modern governance systems to demonstrate how Daoist philosophy enables ethical leadership alongside sustainable progress.",
    pages: "pp. 16-19",
    keywords: "Gan Yang, Chinese tradition, modernization debate, intellectual legacy, political philosophy, Confucianism, modern China, cultural revival, reform discourse, Chinese thought",
    category: "Social Sciences",
    fileName: "Mr. Mohit.pdf",
    fileSize: "721 KB",
    pdfUrl: "/articles/04-mr-mohit.pdf",
    views: 210,
    downloads: 15,
  },
  {
    id: 5,
    title: "Confucian AI: Can Machines Cultivate Virtues Like Loyalty (Zhong) and Filial Piety (Xiao)?",
    authors: "Mukul Gaba, Research Scholar, Department of East Asian Studies, University of Delhi",
    volume: "Volume 1",
    issue: "Issue 1",
    date: "November 2026",
    status: "Published",
    doi: "10.5281/imjsi.2026.01.05",
    abstract: "This research examines whether AI systems could exhibit Confucian ethics through the demonstration of two virtues, namely loyalty (Zhong) and filial piety (Xiao). The assessment examines Confucian ethical philosophy together with AI system capabilities to evaluate machine potential in authentic virtue-based behavioural practice. This study merges Confucian scripture interpretation with machine moral conduct assessment through a combined research methodology. Present-day AI systems demonstrate the capacity to execute moral actions through programming, yet they do not possess the core elements of Confucian ethical virtues, which include intentionality and emotional understanding along with moral decision-making ability. The emotional nature of filial piety loyalty cannot be accomplished by modern AI systems since they lack ethical reasoning and self-consciousness abilities. AI is an effective tool for the value promotion of Confucian concepts as long as its functional limits are maintained. The study extends current knowledge in AI ethics discourse by exploring modern technological development and traditional philosophical intellectual traditions. The analysis generates various questions regarding both definitions of virtue and human agency and AI-based ethical decision-making, which establish frameworks for studying these concepts within modern technological development from a philosophical point of view.",
    pages: "pp. 20-27",
    keywords: "Confucian AI, machine ethics, loyalty (Zhong), filial piety (Xiao), virtue ethics, artificial intelligence, moral cultivation, Confucianism, ethical AI, human-machine relations",
    category: "Social Sciences",
    fileName: "Mukul Gaba.pdf",
    fileSize: "890 KB",
    pdfUrl: "/articles/05-mukul-gaba.pdf",
    views: 195,
    downloads: 14,
  },
  {
    id: 6,
    title: "Digital Justice: Examining the Impact of Technology on Legal Proceedings in India",
    authors: "Rajat Pahuja, Ph.D. Research Scholar, Department of Law, Chaudhary Devi Lal University, Sirsa, India",
    volume: "Volume 1",
    issue: "Issue 1",
    date: "November 2026",
    status: "Published",
    doi: "10.5281/imjsi.2026.01.06",
    abstract: "The advent of digital technology has changed the landscape of legal proceedings, ushering in an era commonly referred to as \"digital justice\" this study examines the transformative effects of technology on the legal system in the Indian context. As technology becomes increasingly prevalent in every aspect of the legal system, from case management to court litigation and artificial intelligence in legal research, this study seeks to explore the implications, challenges and opportunities of this digital evolution brings about the right. (Jaya Prakash & Putchala, 2023) The literature review examines the historical development of digital justice globally and in India, shedding light on the integration of key technologies such as e-filing, virtual hearings, and artificial intelligence into legal analysis. By examining the current state of digital justice in India, this study provides nuanced understandings of technology adoption and effectiveness in legal processes. Ethical and legal considerations of the use of technology in the justice system form an important part of the research. The review examines in depth existing legal paradigms and emerging challenges, ensuring a thorough examination of the broader implications of digital transformation. Methodologically, the research employs a multifaceted approach, incorporating case studies, technological assessments, and an exploration of legal and ethical dimensions. The technological landscape in legal proceedings is dissected, with a focus on the impact of e-filing, case management systems, virtual hearings, and the integration of artificial intelligence in legal research and decision making. Challenges and opportunities arising from the digitalization of legal proceedings are systematically identified and categorized, providing valuable insights for legal practitioners, policymakers, and technologists. The study concludes with a comparative analysis of the state of digital justice in India against global practices, extracting lessons and best practices that can be adopted or adapted.",
    pages: "pp. 28-32",
    keywords: "digital justice, legal technology, Indian judiciary, legal proceedings, e-courts, technology and law, justice delivery, digital transformation, legal reforms India, tech-enabled justice",
    category: "Social Sciences",
    fileName: "Rajat Pahuja.pdf",
    fileSize: "857 KB",
    pdfUrl: "/articles/06-rajat-pahuja.pdf",
    views: 185,
    downloads: 12,
  },
  {
    id: 7,
    title: "The Dynamics of Cyber Law: Navigating Legal Challenges in the Digital Age",
    authors: "Sukhmandeep Singh, Advocate in Delhi High Court, LL.B From faculty of Law, Delhi University",
    volume: "Volume 1",
    issue: "Issue 1",
    date: "November 2026",
    status: "Published",
    doi: "10.5281/imjsi.2026.01.07",
    abstract: "In an era defined by unprecedented technological progress, the legal landscape is grappling with the complexities of cyberspace, resulting in the dynamic cyber law. This review examines the \"Dynamics of Cyber Law: Navigating Legal Challenges in the Digital Age\" to open up the multifaceted relationship between law and technology. The abstract discusses the main findings of the study and highlights its objectives, methodology, and key findings. The digital age has brought about a paradigm shift in the way individuals, businesses and governments operate, increasingly relying on technology. As society becomes increasingly digitally connected, the need for electronic regulation appears as the key to maintaining regulatory equity, protecting rights and encouraging innovation is to provide comprehensive understanding, including accepting the important role it plays in the future of regulatory policy if they will be installed. (Hanna, 2018) The study begins by examining the historical development of cyber law, tracing its evolution in the global and Indian context. With an emphasis on rapid technological change, the study highlights the challenges of the digital age introduces, and emphasizes the subsequent need for adaptive regulatory systems. The literature review examines the current state of cyber law in India, finds existing frameworks, notable legal models and emerging trends. Through a case study the paper explores what cyber law really shows and sheds light on its effectiveness in dealing with contemporary challenges. The methodology section describes the research design detailing the methodology and methods used. Combining a mixture of qualitative and quantitative methods, the study seeks to provide a nuanced understanding of legal dynamics in the digital age. Legal policy and case study section spins electronic legal policy specifically in India, using contextual data to demonstrate usability and impact. Analysis of identified challenges is a priority, and information on privacy, cybercrime, and aggressive control is shared in. Providing practical solutions, the study aims to provide valuable insights for policymakers, legal practitioners and academics. The conclusion summarizes the main findings, highlights the implications of the research, and suggests avenues for future research. This study is a timely insight into the complex interplay of law and technology, and paves the way for an informed discourse on the challenges to shipping posed by the digital age.",
    pages: "pp. 33-36",
    keywords: "cyber law, digital age, legal challenges, internet law, data protection, cybersecurity, digital rights, cybercrime, information technology law, online regulation",
    category: "Social Sciences",
    fileName: "Sukhmandeep Singh.pdf",
    fileSize: "769 KB",
    pdfUrl: "/articles/07-sukhmandeep-singh.pdf",
    views: 175,
    downloads: 11,
  },
  {
    id: 8,
    title: "The Dynamics of Indian Nationalism: A Historical Analysis Age",
    authors: "Geetanshu, M.A. in Political Science, Indira Gandhi National Open University, Delhi",
    volume: "Volume 1",
    issue: "Issue 1",
    date: "November 2026",
    status: "Published",
    doi: "10.5281/imjsi.2026.01.08",
    abstract: "This paper seeks to analyse the complex development of Indian nationalism and its profound impact on the course of history in the Indian subcontinent. The main objective is to unpack the many factors that shaped the nationalist movement, examining key ideologies, leaders, movements, regional changes and challenges faced during this transitional period. The historical context highlights the emergence of post-colonial Indian nationalism. By delving into the socio-political, economic and cultural conditions of difficult times, this study aims to provide nuanced understandings of the factors that trigger nationalist sentiments among different populations. The methodology employed encompasses a comprehensive review of existing literature on Indian nationalism, critically evaluating diverse perspectives and identifying gaps in the scholarship. Drawing upon primary sources, including speeches, manifestos, and archival materials, the research employs a chronological approach to trace the evolution of nationalist ideologies and movements. Through this analytical lens, the paper seeks to present a holistic and contextualized account of Indian nationalism. Key findings include an in-depth analysis of the ideological principles, the contribution of leading thinkers and the influence of major movements The role of leading leaders such as Mahatma Gandhi and Jawaharlal Nehru in shaping nationalist discourse is examined. Local dynamics, challenges and controversies within the movement are explored, shedding light on the diversity and complexity of the Indian nationalist experience.",
    pages: "pp. 37-41",
    keywords: "Indian nationalism, historical analysis, colonial India, independence movement, nationalist leaders, freedom struggle, British Raj, political ideology, socio-political movements, Indian identity",
    category: "Social Sciences",
    fileName: "Geetanshu.pdf",
    fileSize: "626 KB",
    pdfUrl: "/articles/08-geetanshu.pdf",
    views: 165,
    downloads: 10,
  },
  {
    id: 9,
    title: "Decline and Fall: Factors Contributing to the Downfall of the Mughal Empire",
    authors: "Aastha Rani, Department of Philosophy, Daulat Ram College, University of Delhi",
    volume: "Volume 1",
    issue: "Issue 1",
    date: "November 2026",
    status: "Published",
    doi: "10.5281/imjsi.2026.01.09",
    abstract: "This paper examines in depth the complex factors that led to the collapse of the Mughal Empire, with the aim of better understanding the historical forces that led to its eventual collapse. Using a historical analytical framework that plays an important role in method adopted by organizing and using different methods of primary and secondary sources, this paper seeks to shed light on the complementary forces that weakened the once mighty Mughal Empire. The historical background brings the height of the Mughal Empire, showcases its cultural prosperity and political dominance under famous rulers like Akbar, Shah Jahan and then reveals the economic challenges plaguing the empire -Struggles, search for succession of crisis and power struggle, opening up the intermediate elements it destroyed political unity. Military expenditure section analyses the decline of Mughal military strength considering corruption, lack of modernization and local threats as contributing factors. Social and cultural dynamics are examined to understand changes in cultural support, lifestyle, the decline of internal unity and the influence of religious pressure on Mughal textiles under mankind. The paper also investigates external threats, including invasions by Persian and Afghan forces, and the geopolitical factors that heightened the empire's vulnerability. Highlighting the impact of European colonialism, particularly British influence, the research delves into trade imbalances, colonial policies, and the erosion of Mughal autonomy as pivotal factors in the empire's decline. In conclusion, this paper emphasizes the interconnected nature of these factors and underscores the importance of comprehending the decline of the Mughal Empire as a complex historical process. The findings of this research contribute to a nuanced understanding of South Asian history, offering insights into the lasting consequences of the Mughal Empire's decline on the region's socio-political landscape.",
    pages: "pp. 42-46",
    keywords: "Mughal Empire, decline, downfall factors, political instability, economic crisis, colonial expansion, military weakness, succession conflicts, regional powers, historical analysis, imperial collapse",
    category: "Social Sciences",
    fileName: "Aastha Rani.pdf",
    fileSize: "721 KB",
    pdfUrl: "/articles/09-aastha-rani.pdf",
    views: 155,
    downloads: 9,
  },
];

const initialIssues: IssueItem[] = [
  {
    id: 1,
    volume: "Volume 1",
    issue: "Issue 1",
    period: "November 2026",
    publicationDate: "2026-11-01",
    status: "Published",
    articlesCount: 9,
    theme: "Inaugural Multidisciplinary Social Inquiry Issue",
  },
];

const initialMembers: EditorialMember[] = [
  {
    id: 1,
    name: "Dr. Deepak Setia",
    role: "Editor-in-Chief",
    designation: "Assistant Professor",
    affiliation: "Department of Political Science, Ram Lal Anand College, University of Delhi",
    email: "deepak.polsc@rla.du.ac.in",
    specialization: "Political Science",
    photoUrl: "/images/editorial/dr-deepak-setia.png",
    phone: "+91 8527231973",
    websiteUrl: "https://rlacollege.edu.in/academics/departments/Political%2BScience/faculty-detail-clone/fc421ca827450acbf2ead15941ef2f5b2a20e5d031e14e742476532cf9fd2638",
  },
  {
    id: 2,
    name: "Dr. Archana Kumari",
    role: "Editorial Board Member",
    designation: "Assistant Professor",
    affiliation: "Department of History, Indraprastha College for Women, University of Delhi",
    email: "archana.history@ip.du.ac.in",
    specialization: "History",
    photoUrl: "/images/editorial/dr-archana-kumari.png",
    websiteUrl: "https://ipcollege.ac.in",
  },
  {
    id: 3,
    name: "Dr. Vikash Yadav",
    role: "Editorial Board Member",
    designation: "Assistant Professor",
    affiliation: "Department of Political Science at the School of Liberal Education, Galgotias University",
    email: "vikash.yadav@galgotiasuniversity.edu.in",
    specialization: "Political Science",
    photoUrl: "/images/editorial/dr-vikash-yadav.png",
    websiteUrl: "https://www.galgotiasuniversity.edu.in",
  },
  {
    id: 4,
    name: "Dr. Amarjeet Singh",
    role: "Editorial Board Member",
    designation: "Assistant Professor",
    affiliation: "Department of Zoology, Sri Venkateswara College, University of Delhi",
    email: "amarjeet@svc.ac.in",
    specialization: "Zoology",
    photoUrl: "/images/editorial/dr-amarjeet-singh.png",
    websiteUrl: "https://www.svc.ac.in",
  },
  {
    id: 5,
    name: "Dr. Gajendra",
    role: "Editorial Board Member",
    designation: "Assistant Professor",
    affiliation: "Centre for Diaspora Studies, Central University of Gujarat",
    email: "gajendra@cug.ac.in",
    specialization: "Diaspora Studies",
    photoUrl: "/images/editorial/dr-gajendra.png",
    websiteUrl: "https://cug.ac.in",
  },
  {
    id: 6,
    name: "Dr. Sudipto Mitra (PhD, London), FRAS",
    role: "Editorial Board Member",
    designation: "Assistant Professor",
    affiliation: "Department of History, Pachhunga University College, Mizoram University",
    email: "sudipto.boulevardier@gmail.com",
    specialization: "History",
    photoUrl: "/images/editorial/dr-sudipto-mitra.png",
    websiteUrl: "https://pucollege.edu.in",
  },
  {
    id: 7,
    name: "Dr. Anisha Kaul",
    role: "Editorial Board Member",
    designation: "Assistant Professor",
    affiliation: "Department of English, Indraprastha College for Women, University of Delhi",
    email: "anishakaul@ip.du.ac.in",
    specialization: "English",
    photoUrl: "/images/editorial/dr-anisha-kaul.png",
    websiteUrl: "https://ipcollege.ac.in",
  },
  {
    id: 8,
    name: "Dr. Kumar Saurabh",
    role: "Editorial Board Member",
    designation: "Assistant Professor",
    affiliation: "Department of History, Miranda House College, University of Delhi",
    email: "kumar.saurabh@mirandahouse.ac.in",
    specialization: "History",
    photoUrl: "/images/editorial/dr-kumar-saurabh.png",
    websiteUrl: "https://www.mirandahouse.ac.in",
  },
  {
    id: 9,
    name: "Prof. Akbota Zholdasbekova",
    role: "Editorial Board Member",
    designation: "Professor",
    affiliation: "Department of Regional Studies, L.N. Gumilyov Eurasian National University, Kazakhstan",
    email: "eic.astana@gmail.com",
    specialization: "International Relations & Regional Studies",
    photoUrl: "/images/editorial/prof-akbota-zholdasbekova.png",
  },
  {
    id: 10,
    name: "Dr. Dang Thai Binh",
    role: "Editorial Board Member",
    designation: "Head of Training Department",
    affiliation: "Training Department, Thai Binh University, Vietnam",
    email: "dangthaibinh1985@gmail.com",
    specialization: "Business, Economics & Organisation Sciences",
    photoUrl: "/images/editorial/dr-dang-thai-binh.png",
  },
  {
    id: 11,
    name: "Prof. Patrick Muthengi Maluki (EBS)",
    role: "Editorial Board Member",
    designation: "Associate Professor & Director",
    affiliation: "Institute of Diplomacy and International Studies, University of Nairobi, Kenya",
    email: "patrick.maluki@uonbi.ac.ke",
    specialization: "Diplomacy, Peace & Conflict Studies",
    photoUrl: "/images/editorial/prof-patrick-maluki.png",
  },
];

const initialInstructions: AuthorInstructionsData = {
  manuscriptScope: "Submissions are welcomed in Humanities, Social Sciences, Commerce, Law, Management, Philosophy, Education, and Multidisciplinary Studies.",
  abstractWordLimit: "200 - 250 words",
  keywordsLimit: "4 to 6 keywords separated by semicolons",
  formattingFont: "Times New Roman / Calibri, 12pt font size, 1.5 line spacing, 1-inch margins on all sides.",
  citationStyle: "APA 7th Edition (American Psychological Association) with active DOIs for all reference items.",
  plagiarismThreshold: "Strictly under 10% (excluding references and standard quotations).",
  apcPolicy: "Open Access publication is subsidized. Free submission and processing for Volume 1.",
  checklistItems: [
    "Manuscript is original and has not been published elsewhere.",
    "Title page contains all author affiliations and corresponding email.",
    "Abstract is structured within 250 words with 4-6 keywords.",
    "All references adhere strictly to APA 7th Edition style.",
    "Plagiarism similarity index is verified below 10%.",
    "Figures and tables are numbered with explicit captions and source credits.",
  ],
};

const initialEthics: PublicationEthicsData = {
  authorshipCriteria: "Authorship must reflect substantial contributions to conception, design, acquisition of data, analysis, drafting, and final approval.",
  peerReviewPolicy: "Double-blind peer review system ensuring impartial critique by at least two independent subject matter referees within 2-3 weeks.",
  plagiarismProtocol: "All submissions undergo rigorous similarity screening prior to editorial assessment using licensed software. Plagiarized texts face immediate rejection.",
  conflictOfInterest: "Authors, editors, and reviewers must disclose any financial, professional, or personal competing interests upon submission.",
  retractionPolicy: "In cases of academic misconduct, data falsification, or copyright violation, articles will be promptly retracted with formal notice.",
  humanEthics: "Research involving human participants must provide institutional ethical review board clearance and informed consent statements.",
};

const initialContact: ContactData = {
  officeAddress: defaultCompanyInfo.address,
  editorialEmail: defaultCompanyInfo.email,
  publisherEmail: "editor@impulseresearchwork.com",
  helplinePhone: "+91 8527231973 (WhatsApp Consultation Available)",
  officeHours: "Monday to Saturday: 9:00 AM – 6:00 PM IST",
  responseTime: "Editorial replies provided within 24 to 48 working hours.",
};

const initialSidebar: SidebarConfigData = {
  showEditorialPolicies: true,
  showCoverBox: true,
  coverPageHeading: "Cover Page",
  coverImageUrl: "/images/manthan-cover-page.png",
  coverBoxTitle: "Manthan: International Multidisciplinary Journal of Social Inquiry",
  coverBoxIssn: "Under Process (Online)",
  coverBoxUrl: "https://manthanjournal.com",
  showManuscriptStatus: true,
  manuscriptStatusText: "Manuscript Status",
  manuscriptStatusLink: "/manuscript-status",
  showPlagiarismRemovalServices: false,
  plagiarismRemovalServicesText: "Plagiarism Removal Services",
  plagiarismRemovalServicesLink: "/plagiarism",
  showCreativeCommons: true,
  ccLicenseText: "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License.",
  showPlagiarismRemoverOnline: false,
  plagiarismRemoverOnlineText: "Plagiarism Remover Online",
  plagiarismRemoverOnlineLink: "/plagiarism",
  showImpactFactor: true,
  impactFactorValue: "Impact Factor: xxxx*",
  showSearchBar: true,
};

const initialMessages: MessageItem[] = [
  {
    id: 1,
    sender: "Prof. Arindam Das",
    email: "arindam.das@univ.edu",
    subject: "Manuscript Status Query: IMJSI-2026-088",
    date: "28 Oct 2026",
    isRead: true,
    content: "Respected Editor, I have submitted our empirical paper on rural credit unions. Could you confirm the completion of initial peer review?",
  },
  {
    id: 2,
    sender: "Dr. Kavita Menon",
    email: "kavita.m@researchinst.org",
    subject: "Inquiry regarding Special Issue on Gender & Society",
    date: "25 Oct 2026",
    isRead: true,
    content: "Greetings. Our department is interested in organizing a themed issue with Manthan IMJSI in early 2027. Please share guest editorial guidelines.",
  },
];

const normalizeEditorialMember = (item: EditorialMember): EditorialMember => {
  const nameLower = (item.name || "").toLowerCase();
  let photoUrl = item.photoUrl;
  let websiteUrl = item.websiteUrl;

  if (nameLower.includes("deepak setia")) {
    websiteUrl = "https://rlacollege.edu.in/academics/departments/Political%2BScience/faculty-detail-clone/fc421ca827450acbf2ead15941ef2f5b2a20e5d031e14e742476532cf9fd2638";
    if (!photoUrl && !item.photoData) {
      photoUrl = "/images/editorial/dr-deepak-setia.png";
    }
    return {
      ...item,
      role: item.role || "Editor-in-Chief",
      designation: item.designation || "Assistant Professor",
      websiteUrl,
      photoUrl,
    };
  }

  if (!photoUrl && !item.photoData) {
    if (nameLower.includes("archana")) photoUrl = "/images/editorial/dr-archana-kumari.png";
    else if (nameLower.includes("vikash")) photoUrl = "/images/editorial/dr-vikash-yadav.png";
    else if (nameLower.includes("amarjeet")) photoUrl = "/images/editorial/dr-amarjeet-singh.png";
    else if (nameLower.includes("gajendra")) photoUrl = "/images/editorial/dr-gajendra.png";
    else if (nameLower.includes("sudipto")) photoUrl = "/images/editorial/dr-sudipto-mitra.png";
    else if (nameLower.includes("anisha")) photoUrl = "/images/editorial/dr-anisha-kaul.png";
    else if (nameLower.includes("saurabh")) photoUrl = "/images/editorial/dr-kumar-saurabh.png";
    else if (nameLower.includes("akbota") || nameLower.includes("zholdasbekova")) photoUrl = "/images/editorial/prof-akbota-zholdasbekova.png";
    else if (nameLower.includes("dang") || nameLower.includes("thai binh")) photoUrl = "/images/editorial/dr-dang-thai-binh.png";
    else if (nameLower.includes("patrick") || nameLower.includes("maluki")) photoUrl = "/images/editorial/prof-patrick-maluki.png";
  }

  return {
    ...item,
    designation: item.designation || "Assistant Professor",
    photoUrl,
    websiteUrl,
  };
};

const K_MEMBERS_MIGRATION_V2 = "manthan_migrated_v20261201_members_v3";
const K_ARTICLES_MIGRATION_V4 = "manthan_migrated_v20261211_9articles_seq";

function mergeNewBoardMembersOnce(list: EditorialMember[]): EditorialMember[] {
  const newEntries = initialMembers.filter((m) => m.id >= 9);
  let result = [...list];
  let maxId = result.reduce((acc, m) => Math.max(acc, m.id || 0), 0);

  for (const entry of newEntries) {
    const nameKey = entry.id === 9 ? "akbota" : entry.id === 10 ? "dang thai binh" : "maluki";
    const exists = result.some(
      (existing) =>
        (existing.email && entry.email && existing.email.toLowerCase() === entry.email.toLowerCase()) ||
        (existing.name && existing.name.toLowerCase().includes(nameKey))
    );
    if (!exists) {
      maxId += 1;
      result.push({ ...entry, id: maxId });
    }
  }
  return result;
}

function safeSetStorage(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function stripHeavyArticleData(list: ArticleItem[]): ArticleItem[] {
  return list.map((art) => {
    if (art.fileData && art.fileData.length > 25_000) {
      if (art.id) {
        saveArticlePdfToIdb(art.id, art.fileData);
      }
      const { fileData: _omitted, ...rest } = art;
      return rest;
    }
    return art;
  });
}

function persistArticlesSafely(list: ArticleItem[]) {
  const light = stripHeavyArticleData(list);
  safeSetStorage(K_ARTICLES, JSON.stringify(light));
}

function mergeHydratedPdfs(
  list: ArticleItem[],
  pdfMap: Record<string, string>
): ArticleItem[] {
  if (!pdfMap || Object.keys(pdfMap).length === 0) return list;
  return list.map((art) => {
    if (!art.fileData && art.id && pdfMap[String(art.id)]) {
      return { ...art, fileData: pdfMap[String(art.id)] };
    }
    return art;
  });
}

export function JournalDataProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<JournalSettings>(initialSettings);
  const [announcement, setAnnouncement] = useState<AnnouncementData>(initialAnnouncement);
  const [homepage, setHomepage] = useState<HomepageData>(initialHomepage);
  const [articles, setArticles] = useState<ArticleItem[]>(initialArticlesList);
  const [issues, setIssues] = useState<IssueItem[]>(initialIssues);
  const [members, setMembers] = useState<EditorialMember[]>(initialMembers);
  const [instructions, setInstructions] = useState<AuthorInstructionsData>(initialInstructions);
  const [ethics, setEthics] = useState<PublicationEthicsData>(initialEthics);
  const [contact, setContact] = useState<ContactData>(initialContact);
  const [sidebarConfig, setSidebarConfig] = useState<SidebarConfigData>(initialSidebar);
  const [messages, setMessages] = useState<MessageItem[]>(initialMessages);
  const [persistentCloud, setPersistentCloud] = useState<boolean | null>(null);

  // Background server synchronizer so changes on Mobile/PC/Tablet persist everywhere
  const syncToServer = (payload: Record<string, any>) => {
    try {
      if (typeof window !== "undefined") {
        const timestamp = Date.now();
        safeSetStorage(K_VERSION, String(timestamp));
        const cleanPayload: Record<string, any> = { ...payload, timestamp };
        if (Array.isArray(cleanPayload.articles)) {
          cleanPayload.articles = cleanPayload.articles.map((art: ArticleItem) => {
            if (art.pdfUrl && art.fileData && art.fileData.length > 50_000) {
              const { fileData: _omitted, ...rest } = art;
              return rest;
            }
            return art;
          });
        }
        fetch("/api/journal-data", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(cleanPayload),
        }).catch(() => {});
      }
    } catch {}
  };

  // Load saved state from localStorage on mount & synchronize with server
  useEffect(() => {
    try {
      const needsMemberMigration = !localStorage.getItem(K_MEMBERS_MIGRATION_V2);
      const needsArticlesMigration = !localStorage.getItem(K_ARTICLES_MIGRATION_V4);
      const s = localStorage.getItem(K_SETTINGS);
      if (s) {
        try {
          const parsed = JSON.parse(s);
          if (!parsed.address || parsed.address.includes("New Delhi & NCR") || parsed.address.includes("Dilkhush Bagh")) {
            parsed.address = "Happy Monga House, 33 and Satpal Wali Gali, Kalanwali, District Sirsa, Haryana – 125201, India";
          }
          if (!parsed.subject || parsed.subject.includes("Economics, Political Science")) {
            parsed.subject = "Social Sciences";
          }
          if (!parsed.impactFactor || parsed.impactFactor.includes("6.345")) {
            parsed.impactFactor = "xxxx*";
          }
          setSettings(parsed);
          try { localStorage.setItem(K_SETTINGS, JSON.stringify(parsed)); } catch {}
        } catch {
          setSettings(JSON.parse(s));
        }
      }

      const a = localStorage.getItem(K_ANNOUNCE);
      if (a) setAnnouncement(JSON.parse(a));

      const h = localStorage.getItem(K_HOMEPAGE);
      if (h) setHomepage(JSON.parse(h));

      if (needsArticlesMigration) {
        setArticles(initialArticlesList);
        persistArticlesSafely(initialArticlesList);
      } else {
        const art = localStorage.getItem(K_ARTICLES);
        if (art !== null) {
          try {
            const parsed = JSON.parse(art);
            if (Array.isArray(parsed) && parsed.length > 0) {
              const sanitizedArt = parsed.map((a: ArticleItem) => {
                if (a.date === "October 2026" || a.date === "August 2026") {
                  return { ...a, date: "November 2026" };
                }
                return a;
              });
              setArticles(sanitizedArt);
              persistArticlesSafely(sanitizedArt);
              getAllArticlePdfsFromIdb().then((pdfMap) => {
                if (Object.keys(pdfMap).length > 0) {
                  setArticles((curr) => mergeHydratedPdfs(curr, pdfMap));
                }
              });
            } else {
              setArticles(initialArticlesList);
            }
          } catch {
            setArticles(initialArticlesList);
          }
        } else {
          setArticles(initialArticlesList);
          persistArticlesSafely(initialArticlesList);
        }
      }

      const iss = localStorage.getItem(K_ISSUES);
      if (iss) {
        try {
          const parsedIss = JSON.parse(iss);
          if (Array.isArray(parsedIss) && parsedIss.length > 0) {
            const sanitizedIss = parsedIss.map((issue: IssueItem) => {
              let updatedIssue = issue;
              if (issue.id === 1 && (issue.period?.toLowerCase().includes("october") || issue.period?.toLowerCase().includes("august"))) {
                updatedIssue = { ...updatedIssue, period: "November 2026", publicationDate: "2026-11-01" };
              }
              if (needsArticlesMigration && updatedIssue.id === 1) {
                updatedIssue = { ...updatedIssue, articlesCount: initialArticlesList.length };
              }
              return updatedIssue;
            });
            setIssues(sanitizedIss);
            try { localStorage.setItem(K_ISSUES, JSON.stringify(sanitizedIss)); } catch {}
          } else {
            setIssues(initialIssues);
          }
        } catch {
          setIssues(initialIssues);
        }
      } else {
        setIssues(initialIssues);
        try { localStorage.setItem(K_ISSUES, JSON.stringify(initialIssues)); } catch {}
      }

      const m = localStorage.getItem(K_MEMBERS);
      if (m) {
        try {
          const parsed = JSON.parse(m);
          if (Array.isArray(parsed) && parsed.length > 0) {
            let normalized = parsed.map(normalizeEditorialMember);
            if (needsMemberMigration) {
              normalized = mergeNewBoardMembersOnce(normalized);
            }
            setMembers(normalized);
            try { localStorage.setItem(K_MEMBERS, JSON.stringify(normalized)); } catch {}
          }
        } catch {
          setMembers(initialMembers);
        }
      } else {
        try { localStorage.setItem(K_MEMBERS, JSON.stringify(initialMembers)); } catch {}
      }

      const ins = localStorage.getItem(K_INSTRUCT);
      if (ins) setInstructions(JSON.parse(ins));

      const eth = localStorage.getItem(K_ETHICS);
      if (eth) setEthics(JSON.parse(eth));

      const c = localStorage.getItem(K_CONTACT);
      if (c) {
        try {
          const parsed = JSON.parse(c);
          if (!parsed.officeAddress || parsed.officeAddress.includes("New Delhi & NCR") || parsed.officeAddress.includes("Dilkhush Bagh")) {
            parsed.officeAddress = "Happy Monga House, 33 and Satpal Wali Gali, Kalanwali, District Sirsa, Haryana – 125201, India";
          }
          setContact(parsed);
          try { localStorage.setItem(K_CONTACT, JSON.stringify(parsed)); } catch {}
        } catch {
          setContact(JSON.parse(c));
        }
      }

      const sb = localStorage.getItem(K_SIDEBAR);
      if (sb) {
        try {
          const parsed = JSON.parse(sb);
          if (!parsed.coverImageUrl) {
            parsed.coverImageUrl = "/images/manthan-cover-page.png";
          }
          if (!parsed.coverPageHeading) {
            parsed.coverPageHeading = "Cover Page";
          }
          setSidebarConfig(parsed);
        } catch {
          setSidebarConfig(JSON.parse(sb));
        }
      }

      const msg = localStorage.getItem(K_MESSAGES);
      if (msg) setMessages(JSON.parse(msg));

      // Fetch live cross-device state from server API with cache busting
      fetch(`/api/journal-data?_t=${Date.now()}`, {
        cache: "no-store",
        headers: { "Cache-Control": "no-cache", "Pragma": "no-cache" },
      })
        .then((res) => res.json())
        .then((json) => {
          if (typeof json?.persistentCloud === "boolean") {
            setPersistentCloud(json.persistentCloud);
          }
          if (json.success && json.data) {
            const d = json.data;
            const localVersionStr = localStorage.getItem(K_VERSION);
            const localVersion = localVersionStr ? parseInt(localVersionStr, 10) : 0;
            const serverVersion = json.timestamp || d.timestamp || 0;

            // Check local articles
            const localArtStr = localStorage.getItem(K_ARTICLES);
            let localArticles: ArticleItem[] = [];
            let hasLocalArticles = false;
            if (localArtStr !== null) {
              try {
                const parsed = JSON.parse(localArtStr);
                if (Array.isArray(parsed) && parsed.length > 0) {
                  localArticles = parsed;
                  hasLocalArticles = true;
                }
              } catch {}
            }

            // If the client has published edits newer than the server,
            // NEVER let the server overwrite client's work!
            // Instead sync client's edits to server!
            if (localVersion > serverVersion) {
              const fullPayload: Record<string, any> = { timestamp: localVersion };
              const s = localStorage.getItem(K_SETTINGS);
              if (s) try { fullPayload.settings = JSON.parse(s); } catch {}
              const an = localStorage.getItem(K_ANNOUNCE);
              if (an) try { fullPayload.announcement = JSON.parse(an); } catch {}
              const hp = localStorage.getItem(K_HOMEPAGE);
              if (hp) try { fullPayload.homepage = JSON.parse(hp); } catch {}
              const is = localStorage.getItem(K_ISSUES);
              if (is) try { fullPayload.issues = JSON.parse(is); } catch {}
              const mem = localStorage.getItem(K_MEMBERS);
              if (mem) try { fullPayload.members = JSON.parse(mem); } catch {}
              if (needsArticlesMigration) {
                fullPayload.articles = initialArticlesList;
                if (Array.isArray(fullPayload.issues)) {
                  fullPayload.issues = fullPayload.issues.map((iss: IssueItem) =>
                    iss.id === 1 ? { ...iss, articlesCount: initialArticlesList.length } : iss
                  );
                } else {
                  fullPayload.issues = initialIssues;
                }
                fullPayload.timestamp = Date.now();
                persistArticlesSafely(initialArticlesList);
                safeSetStorage(K_ISSUES, JSON.stringify(fullPayload.issues));
                safeSetStorage(K_VERSION, String(fullPayload.timestamp));
                safeSetStorage(K_ARTICLES_MIGRATION_V4, "1");
              } else if (hasLocalArticles) {
                fullPayload.articles = localArticles;
              }
              const con = localStorage.getItem(K_CONTACT);
              if (con) try { fullPayload.contact = JSON.parse(con); } catch {}
              const sb = localStorage.getItem(K_SIDEBAR);
              if (sb) try { fullPayload.sidebarConfig = JSON.parse(sb); } catch {}

              fetch("/api/journal-data", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(fullPayload),
              }).catch(() => {});
              if (needsMemberMigration) {
                safeSetStorage(K_MEMBERS_MIGRATION_V2, "1");
              }
              return;
            }

            // Server state adoption — protect against empty/default server reset (serverVersion === 0) overwriting extra local articles
            const serverHasArticles = Array.isArray(d.articles) && d.articles.length > 0;
            const isDefaultResetOverwrite =
              serverVersion === 0 &&
              hasLocalArticles &&
              localArticles.length > (d.articles?.length || 0);

            if (needsArticlesMigration && (!serverHasArticles || serverVersion < 1796986420878)) {
              setArticles(initialArticlesList);
              persistArticlesSafely(initialArticlesList);
              safeSetStorage(K_ARTICLES_MIGRATION_V4, "1");
              if (!serverHasArticles || d.articles.length < initialArticlesList.length) {
                fetch("/api/journal-data", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    articles: initialArticlesList,
                    issues: initialIssues,
                    timestamp: Date.now(),
                  }),
                }).catch(() => {});
              }
            } else if (serverHasArticles && !isDefaultResetOverwrite) {
              if (needsArticlesMigration) {
                safeSetStorage(K_ARTICLES_MIGRATION_V4, "1");
              }
              const sanitizedArt = d.articles.map((a: ArticleItem) => {
                if (a.date === "October 2026" || a.date === "August 2026") {
                  return { ...a, date: "November 2026" };
                }
                return a;
              });
              getAllArticlePdfsFromIdb().then((pdfMap) => {
                const hydrated = mergeHydratedPdfs(sanitizedArt, pdfMap);
                setArticles(hydrated);
                persistArticlesSafely(hydrated);
              });
            } else if (hasLocalArticles) {
              getAllArticlePdfsFromIdb().then((pdfMap) => {
                const hydrated = mergeHydratedPdfs(localArticles, pdfMap);
                setArticles(hydrated);
              });
              fetch("/api/journal-data", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ articles: stripHeavyArticleData(localArticles), timestamp: Date.now() }),
              }).catch(() => {});
            }

            if (d.settings) {
              const sanitizedSettings = { ...d.settings };
              if (!sanitizedSettings.address || sanitizedSettings.address.includes("New Delhi & NCR") || sanitizedSettings.address.includes("Dilkhush Bagh")) {
                sanitizedSettings.address = "Happy Monga House, 33 and Satpal Wali Gali, Kalanwali, District Sirsa, Haryana – 125201, India";
              }
              if (!sanitizedSettings.subject || sanitizedSettings.subject.includes("Economics, Political Science")) {
                sanitizedSettings.subject = "Social Sciences";
              }
              if (!sanitizedSettings.impactFactor || sanitizedSettings.impactFactor.includes("6.345")) {
                sanitizedSettings.impactFactor = "xxxx*";
              }
              setSettings(sanitizedSettings);
              try { localStorage.setItem(K_SETTINGS, JSON.stringify(sanitizedSettings)); } catch {}
            }
            if (d.announcement) {
              setAnnouncement(d.announcement);
              try { localStorage.setItem(K_ANNOUNCE, JSON.stringify(d.announcement)); } catch {}
            }
            if (d.homepage) {
              setHomepage(d.homepage);
              try { localStorage.setItem(K_HOMEPAGE, JSON.stringify(d.homepage)); } catch {}
            }
            if (d.issues && Array.isArray(d.issues)) {
              const sanitizedIssues = d.issues.map((iss: IssueItem) => {
                if (iss.id === 1 && (!iss.period || iss.period.toLowerCase().includes("august") || iss.period.toLowerCase().includes("october"))) {
                  return {
                    ...iss,
                    period: "November 2026",
                    publicationDate: "2026-11-01",
                  };
                }
                return iss;
              });
              setIssues(sanitizedIssues);
              try { localStorage.setItem(K_ISSUES, JSON.stringify(sanitizedIssues)); } catch {}
            }
            if (d.members && Array.isArray(d.members)) {
              let normalized = d.members.map(normalizeEditorialMember);
              if (needsMemberMigration) {
                normalized = mergeNewBoardMembersOnce(normalized);
              }
              setMembers(normalized);
              try {
                localStorage.setItem(K_MEMBERS, JSON.stringify(normalized));
                if (needsMemberMigration) {
                  localStorage.setItem(K_MEMBERS_MIGRATION_V2, "1");
                }
              } catch {}
            } else if (needsMemberMigration) {
              try { localStorage.setItem(K_MEMBERS_MIGRATION_V2, "1"); } catch {}
            }
            if (d.instructions) {
              setInstructions(d.instructions);
              try { localStorage.setItem(K_INSTRUCT, JSON.stringify(d.instructions)); } catch {}
            }
            if (d.ethics) {
              setEthics(d.ethics);
              try { localStorage.setItem(K_ETHICS, JSON.stringify(d.ethics)); } catch {}
            }
            if (d.contact) {
              const sanitizedContact = { ...d.contact };
              if (!sanitizedContact.officeAddress || sanitizedContact.officeAddress.includes("New Delhi & NCR") || sanitizedContact.officeAddress.includes("Dilkhush Bagh")) {
                sanitizedContact.officeAddress = "Happy Monga House, 33 and Satpal Wali Gali, Kalanwali, District Sirsa, Haryana – 125201, India";
              }
              setContact(sanitizedContact);
              try { localStorage.setItem(K_CONTACT, JSON.stringify(sanitizedContact)); } catch {}
            }
            if (d.sidebarConfig) {
              const sanitizedSidebar = { ...d.sidebarConfig };
              if (!sanitizedSidebar.coverImageUrl) {
                sanitizedSidebar.coverImageUrl = "/images/manthan-cover-page.png";
              }
              if (!sanitizedSidebar.coverPageHeading) {
                sanitizedSidebar.coverPageHeading = "Cover Page";
              }
              if (sanitizedSidebar.impactFactorValue && sanitizedSidebar.impactFactorValue.includes("6.345")) {
                sanitizedSidebar.impactFactorValue = "Impact Factor: xxxx*";
              }
              setSidebarConfig(sanitizedSidebar);
              try { localStorage.setItem(K_SIDEBAR, JSON.stringify(sanitizedSidebar)); } catch {}
            }
            if (d.messages && Array.isArray(d.messages)) {
              setMessages(d.messages);
              try { localStorage.setItem(K_MESSAGES, JSON.stringify(d.messages)); } catch {}
            }
            if (serverVersion) {
              try { localStorage.setItem(K_VERSION, String(serverVersion)); } catch {}
            }
          }
        })
        .catch(() => {});
    } catch {}
  }, []);

  const updateSettings = (newSettings: Partial<JournalSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem(K_SETTINGS, JSON.stringify(updated));
      } catch {}
      syncToServer({ settings: updated });
      return updated;
    });
  };

  const updateAnnouncement = (newAnn: Partial<AnnouncementData>) => {
    setAnnouncement((prev) => {
      const updated = { ...prev, ...newAnn };
      try {
        localStorage.setItem(K_ANNOUNCE, JSON.stringify(updated));
      } catch {}
      syncToServer({ announcement: updated });
      return updated;
    });
  };

  const updateHomepage = (newData: Partial<HomepageData>) => {
    setHomepage((prev) => {
      const updated = { ...prev, ...newData };
      try {
        localStorage.setItem(K_HOMEPAGE, JSON.stringify(updated));
      } catch {}
      syncToServer({ homepage: updated });
      return updated;
    });
  };

  const addArticle = (art: Omit<ArticleItem, "id" | "views" | "downloads">) => {
    setArticles((prev) => {
      const nextId = prev.length ? Math.max(...prev.map((p) => p.id || 0)) + 1 : 1;
      const newItem: ArticleItem = {
        ...art,
        id: nextId,
        doi: art.doi || `10.5281/imjsi.2026.01.${nextId < 10 ? `0${nextId}` : nextId}`,
        views: 0,
        downloads: 0,
      };
      const updated = [newItem, ...prev];
      persistArticlesSafely(updated);
      syncToServer({ articles: updated });
      return updated;
    });
  };

  const updateArticle = (art: ArticleItem) => {
    setArticles((prev) => {
      const updated = prev.map((p) => (p.id === art.id ? art : p));
      persistArticlesSafely(updated);
      syncToServer({ articles: updated });
      return updated;
    });
  };

  const deleteArticle = (id: number) => {
    deleteArticlePdfFromIdb(id);
    setArticles((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      persistArticlesSafely(updated);
      safeSetStorage(K_VERSION, String(Date.now()));
      syncToServer({ articles: updated });
      return updated;
    });
  };

  const reorderArticles = (newArticles: ArticleItem[]) => {
    setArticles(newArticles);
    persistArticlesSafely(newArticles);
    safeSetStorage(K_VERSION, String(Date.now()));
    syncToServer({ articles: newArticles });
  };

  const addIssue = (iss: Omit<IssueItem, "id" | "articlesCount">) => {
    setIssues((prev) => {
      const newItem: IssueItem = {
        ...iss,
        id: prev.length ? Math.max(...prev.map((p) => p.id)) + 1 : 1,
        articlesCount: 0,
      };
      const updated = [...prev, newItem];
      try {
        localStorage.setItem(K_ISSUES, JSON.stringify(updated));
      } catch {}
      syncToServer({ issues: updated });
      return updated;
    });
  };

  const updateIssue = (iss: IssueItem) => {
    setIssues((prev) => {
      const updated = prev.map((p) => (p.id === iss.id ? iss : p));
      try {
        localStorage.setItem(K_ISSUES, JSON.stringify(updated));
      } catch {}
      syncToServer({ issues: updated });
      return updated;
    });
  };

  const deleteIssue = (id: number) => {
    setIssues((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      try {
        localStorage.setItem(K_ISSUES, JSON.stringify(updated));
      } catch {}
      syncToServer({ issues: updated });
      return updated;
    });
  };

  const addMember = (m: Omit<EditorialMember, "id">) => {
    setMembers((prev) => {
      const newItem: EditorialMember = {
        ...m,
        id: prev.length ? Math.max(...prev.map((p) => p.id)) + 1 : 1,
      };
      const updated = [...prev, newItem];
      try {
        localStorage.setItem(K_MEMBERS, JSON.stringify(updated));
      } catch {}
      syncToServer({ members: updated });
      return updated;
    });
  };

  const updateMember = (m: EditorialMember) => {
    setMembers((prev) => {
      const updated = prev.map((p) => (p.id === m.id ? m : p));
      try {
        localStorage.setItem(K_MEMBERS, JSON.stringify(updated));
      } catch {}
      syncToServer({ members: updated });
      return updated;
    });
  };

  const deleteMember = (id: number) => {
    setMembers((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      try {
        localStorage.setItem(K_MEMBERS, JSON.stringify(updated));
      } catch {}
      syncToServer({ members: updated });
      return updated;
    });
  };

  const reorderMembers = (newMembers: EditorialMember[]) => {
    setMembers(newMembers);
    try {
      localStorage.setItem(K_MEMBERS, JSON.stringify(newMembers));
    } catch {}
    syncToServer({ members: newMembers });
  };

  const updateInstructions = (data: Partial<AuthorInstructionsData>) => {
    setInstructions((prev) => {
      const updated = { ...prev, ...data };
      try {
        localStorage.setItem(K_INSTRUCT, JSON.stringify(updated));
      } catch {}
      syncToServer({ instructions: updated });
      return updated;
    });
  };

  const updateEthics = (data: Partial<PublicationEthicsData>) => {
    setEthics((prev) => {
      const updated = { ...prev, ...data };
      try {
        localStorage.setItem(K_ETHICS, JSON.stringify(updated));
      } catch {}
      syncToServer({ ethics: updated });
      return updated;
    });
  };

  const updateContact = (data: Partial<ContactData>) => {
    setContact((prev) => {
      const updated = { ...prev, ...data };
      try {
        localStorage.setItem(K_CONTACT, JSON.stringify(updated));
      } catch {}
      syncToServer({ contact: updated });
      return updated;
    });
  };

  const updateSidebarConfig = (data: Partial<SidebarConfigData>) => {
    setSidebarConfig((prev) => {
      const updated = { ...prev, ...data };
      try {
        localStorage.setItem(K_SIDEBAR, JSON.stringify(updated));
      } catch {}
      syncToServer({ sidebarConfig: updated });
      return updated;
    });
  };

  const addMessage = (msg: Omit<MessageItem, "id" | "date" | "isRead">) => {
    setMessages((prev) => {
      const newItem: MessageItem = {
        ...msg,
        id: prev.length ? Math.max(...prev.map((p) => p.id)) + 1 : 1,
        date: "Just now",
        isRead: false,
      };
      const updated = [newItem, ...prev];
      try {
        localStorage.setItem(K_MESSAGES, JSON.stringify(updated));
      } catch {}
      syncToServer({ messages: updated });
      return updated;
    });
  };

  const toggleMessageRead = (id: number) => {
    setMessages((prev) => {
      const updated = prev.map((m) => (m.id === id ? { ...m, isRead: !m.isRead } : m));
      try {
        localStorage.setItem(K_MESSAGES, JSON.stringify(updated));
      } catch {}
      syncToServer({ messages: updated });
      return updated;
    });
  };

  const deleteMessage = (id: number) => {
    setMessages((prev) => {
      const updated = prev.filter((m) => m.id !== id);
      try {
        localStorage.setItem(K_MESSAGES, JSON.stringify(updated));
      } catch {}
      syncToServer({ messages: updated });
      return updated;
    });
  };

  const resetToDefaults = () => {
    setSettings(initialSettings);
    setAnnouncement(initialAnnouncement);
    setHomepage(initialHomepage);
    setArticles(initialArticlesList);
    setIssues(initialIssues);
    setMembers(initialMembers);
    setInstructions(initialInstructions);
    setEthics(initialEthics);
    setContact(initialContact);
    setSidebarConfig(initialSidebar);
    try {
      localStorage.removeItem(K_SETTINGS);
      localStorage.removeItem(K_ANNOUNCE);
      localStorage.removeItem(K_HOMEPAGE);
      localStorage.removeItem(K_ARTICLES);
      localStorage.removeItem(K_ISSUES);
      localStorage.removeItem(K_MEMBERS);
      localStorage.removeItem(K_INSTRUCT);
      localStorage.removeItem(K_ETHICS);
      localStorage.removeItem(K_CONTACT);
      localStorage.removeItem(K_SIDEBAR);
      localStorage.removeItem(K_MESSAGES);
    } catch {}
    syncToServer({
      settings: initialSettings,
      announcement: initialAnnouncement,
      homepage: initialHomepage,
      articles: initialArticlesList,
      issues: initialIssues,
      members: initialMembers,
      instructions: initialInstructions,
      ethics: initialEthics,
      contact: initialContact,
      sidebarConfig: initialSidebar,
      messages: initialMessages,
    });
  };

  const saveAllLive = async (overrides?: Record<string, any>): Promise<boolean> => {
    const timestamp = Date.now();
    const fullPayload = {
      settings: overrides?.settings !== undefined ? overrides.settings : settings,
      announcement: overrides?.announcement !== undefined ? overrides.announcement : announcement,
      homepage: overrides?.homepage !== undefined ? overrides.homepage : homepage,
      articles: overrides?.articles !== undefined ? overrides.articles : articles,
      issues: overrides?.issues !== undefined ? overrides.issues : issues,
      members: overrides?.members !== undefined ? overrides.members : members,
      instructions: overrides?.instructions !== undefined ? overrides.instructions : instructions,
      ethics: overrides?.ethics !== undefined ? overrides.ethics : ethics,
      contact: overrides?.contact !== undefined ? overrides.contact : contact,
      sidebarConfig: overrides?.sidebarConfig !== undefined ? overrides.sidebarConfig : sidebarConfig,
      messages: overrides?.messages !== undefined ? overrides.messages : messages,
      timestamp,
    };

    if (overrides) {
      if (overrides.settings !== undefined) setSettings(overrides.settings);
      if (overrides.announcement !== undefined) setAnnouncement(overrides.announcement);
      if (overrides.homepage !== undefined) setHomepage(overrides.homepage);
      if (overrides.articles !== undefined) setArticles(overrides.articles);
      if (overrides.issues !== undefined) setIssues(overrides.issues);
      if (overrides.members !== undefined) setMembers(overrides.members);
      if (overrides.instructions !== undefined) setInstructions(overrides.instructions);
      if (overrides.ethics !== undefined) setEthics(overrides.ethics);
      if (overrides.contact !== undefined) setContact(overrides.contact);
      if (overrides.sidebarConfig !== undefined) setSidebarConfig(overrides.sidebarConfig);
      if (overrides.messages !== undefined) setMessages(overrides.messages);
    }
    safeSetStorage(K_SETTINGS, JSON.stringify(fullPayload.settings));
    safeSetStorage(K_ANNOUNCE, JSON.stringify(fullPayload.announcement));
    safeSetStorage(K_HOMEPAGE, JSON.stringify(fullPayload.homepage));
    persistArticlesSafely(fullPayload.articles);
    safeSetStorage(K_ISSUES, JSON.stringify(fullPayload.issues));
    safeSetStorage(K_MEMBERS, JSON.stringify(fullPayload.members));
    safeSetStorage(K_INSTRUCT, JSON.stringify(fullPayload.instructions));
    safeSetStorage(K_ETHICS, JSON.stringify(fullPayload.ethics));
    safeSetStorage(K_CONTACT, JSON.stringify(fullPayload.contact));
    safeSetStorage(K_SIDEBAR, JSON.stringify(fullPayload.sidebarConfig));
    safeSetStorage(K_MESSAGES, JSON.stringify(fullPayload.messages));
    safeSetStorage(K_VERSION, String(timestamp));

    const networkPayload = {
      ...fullPayload,
      articles: Array.isArray(fullPayload.articles)
        ? fullPayload.articles.map((art: ArticleItem) => {
            if (art.pdfUrl && art.fileData && art.fileData.length > 50_000) {
              const { fileData: _omitted, ...rest } = art;
              return rest;
            }
            return art;
          })
        : fullPayload.articles,
    };

    try {
      const res = await fetch("/api/journal-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(networkPayload),
      });
      if (res.ok) {
        try {
          const json = await res.json();
          if (typeof json?.persistentCloud === "boolean") {
            setPersistentCloud(json.persistentCloud);
          }
        } catch {}
      }
      return res.ok;
    } catch {
      return false;
    }
  };

  return (
    <JournalDataContext.Provider
      value={{
        settings,
        updateSettings,
        announcement,
        updateAnnouncement,
        homepage,
        updateHomepage,
        articles,
        addArticle,
        updateArticle,
        deleteArticle,
        reorderArticles,
        issues,
        addIssue,
        updateIssue,
        deleteIssue,
        members,
        addMember,
        updateMember,
        deleteMember,
        reorderMembers,
        instructions,
        updateInstructions,
        ethics,
        updateEthics,
        contact,
        updateContact,
        sidebarConfig,
        updateSidebarConfig,
        messages,
        addMessage,
        toggleMessageRead,
        deleteMessage,
        resetToDefaults,
        saveAllLive,
        persistentCloud,
      }}
    >
      {children}
    </JournalDataContext.Provider>
  );
}

export function useJournalData() {
  const context = useContext(JournalDataContext);
  if (!context) {
    throw new Error("useJournalData must be used within a JournalDataProvider");
  }
  return context;
}
