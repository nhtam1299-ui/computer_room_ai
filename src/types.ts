export type ExpressionType = 'happy' | 'sad' | 'scared' | 'excited' | 'warning';

export interface ClickyResponse {
  voicePrompt: string;
  expression: ExpressionType;
  visualAction: string;
  feedbackTrigger?: string;
  achievement?: string;
}

export interface StudentState {
  handsDry: boolean;
  waterNearby: boolean;
  waterSpilled: boolean;
  pluggedIn: boolean;
  powerOn: boolean;
  osStatus: 'off' | 'on' | 'sick' | 'shutting_down';
  posture: 'good' | 'slouched' | 'too_close';
  eyeDistance: number; // cm
  backAngle: number; // degrees
}

export interface VirtualStudent {
  id: string;
  name: string;
  avatar: string;
  progress: number;
  score: number;
  status: 'safe' | 'warning' | 'sick';
  lastAction: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}
