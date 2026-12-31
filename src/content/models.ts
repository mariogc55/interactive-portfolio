export type ContentId = string;

export type ExternalLinkKind =
  'website' | 'repository' | 'professional-network' | 'email' | 'other';

export type MediaResource =
  | {
      readonly id: ContentId;
      readonly kind: 'image';
      readonly src: string;
      readonly alt: string;
    }
  | {
      readonly id: ContentId;
      readonly kind: 'audio' | 'video';
      readonly src: string;
      readonly label: string;
    };

export type PersonalProfile = {
  readonly id: ContentId;
  readonly displayName?: string;
  readonly professionalTitle?: string;
  readonly summary?: string;
  readonly interests?: readonly string[];
  readonly location?: string;
  readonly portrait?: MediaResource;
};

export type SkillContent = {
  readonly id: ContentId;
  readonly name: string;
  readonly category?: string;
  readonly description?: string;
};

export type ProjectContent = {
  readonly id: ContentId;
  readonly name: string;
  readonly summary: string;
  readonly purpose?: string;
  readonly technologies?: readonly string[];
  readonly category?: string;
  readonly status?: string;
  readonly startDate?: string;
  readonly endDate?: string;
  readonly description?: string;
  readonly links?: readonly ExternalLink[];
  readonly media?: readonly MediaResource[];
};

export type EducationContent = {
  readonly id: ContentId;
  readonly institution: string;
  readonly program: string;
  readonly startDate?: string;
  readonly endDate?: string;
  readonly details?: string;
};

export type ExperienceContent = {
  readonly id: ContentId;
  readonly organization: string;
  readonly role: string;
  readonly startDate?: string;
  readonly endDate?: string;
  readonly details?: string;
};

export type ContactContent = {
  readonly id: ContentId;
  readonly email?: string;
  readonly phone?: string;
  readonly location?: string;
  readonly availability?: string;
};

export type ExternalLink = {
  readonly id: ContentId;
  readonly label: string;
  readonly href: string;
  readonly kind: ExternalLinkKind;
};

export type SiteContent = {
  readonly id: ContentId;
  readonly title: string;
  readonly description: string;
  readonly profile: PersonalProfile;
  readonly skills: readonly SkillContent[];
  readonly projects: readonly ProjectContent[];
  readonly education: readonly EducationContent[];
  readonly experience: readonly ExperienceContent[];
  readonly contact: ContactContent;
  readonly externalLinks: readonly ExternalLink[];
  readonly media: readonly MediaResource[];
};

const SAFE_EXTERNAL_PROTOCOLS = new Set(['https:', 'mailto:']);

export function isSafeExternalLink(link: ExternalLink): boolean {
  try {
    const parsedUrl = new URL(link.href, 'https://interactive-portfolio.invalid');

    if (!SAFE_EXTERNAL_PROTOCOLS.has(parsedUrl.protocol)) {
      return false;
    }

    return link.kind === 'email'
      ? parsedUrl.protocol === 'mailto:'
      : parsedUrl.protocol === 'https:';
  } catch {
    return false;
  }
}
