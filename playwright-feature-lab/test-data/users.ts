export interface DemoUser {
  readonly email: string;
  readonly password: string;
  readonly name: string;
  readonly role: string;
}

export const DEMO_USERS = {
  sdet: {
    email: 'sdet@playwright.lab',
    password: 'Playwright123!',
    name: 'Alex Rivera',
    role: 'Senior SDET',
  },
  qa: {
    email: 'qa@playwright.lab',
    password: 'QaPass123!',
    name: 'Samira Patel',
    role: 'QA Engineer',
  },
} as const satisfies Record<string, DemoUser>;
