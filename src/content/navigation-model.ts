export type NavigationSectionId =
  'home' | 'profile' | 'skills' | 'projects' | 'education-experience' | 'contact';

export type NavigationSection = {
  readonly id: NavigationSectionId;
  readonly label: string;
  readonly target: `#${NavigationSectionId}`;
  readonly order: number;
  readonly available: boolean;
};
