import { AmbientTrack, LearningBook } from '../types/workspace';

// Real public documentation bookmarks (progress starts at 0 until user marks read)
export const LEARNING_BOOKS: LearningBook[] = [
  {
    id: 'react-docs',
    title: 'React Official Documentation',
    author: 'React Team',
    category: 'Frontend',
    spineColor: '#75BDF5',
    progress: 0,
    summary: 'Official guides for components, hooks, state management, and effects.',
    keyTakeaways: ['Official reference at react.dev'],
    url: 'https://react.dev',
  },
  {
    id: 'mdn-web',
    title: 'MDN Web Docs (HTML / CSS / JS)',
    author: 'Mozilla Contributors',
    category: 'Frontend',
    spineColor: '#FF8FB8',
    progress: 0,
    summary: 'Comprehensive reference for web standards, DOM APIs, Canvas, and Web Audio.',
    keyTakeaways: ['Official web platform reference at developer.mozilla.org'],
    url: 'https://developer.mozilla.org',
  },
  {
    id: 'ts-handbook',
    title: 'TypeScript Handbook',
    author: 'TypeScript Team',
    category: 'Frontend',
    spineColor: '#A8D8FF',
    progress: 0,
    summary: 'Type annotations, generics, narrowing, and strict compiler configuration.',
    keyTakeaways: ['Official handbook at typescriptlang.org'],
    url: 'https://www.typescriptlang.org/docs/',
  },
  {
    id: 'python-docs',
    title: 'Python 3 Documentation',
    author: 'Python Software Foundation',
    category: 'Backend',
    spineColor: '#C8B6FF',
    progress: 0,
    summary: 'Language reference, standard library, and tutorials for Python 3.',
    keyTakeaways: ['Official reference at docs.python.org'],
    url: 'https://docs.python.org/3/',
  },
];

// Synthesized Web Audio tracks (zero external media, starts only on user click)
export const AMBIENT_TRACKS: AmbientTrack[] = [
  {
    id: 'lofi',
    title: 'Cotton Candy Lo-Fi',
    subtitle: 'Warm dreamy chords & soft vinyl breeze',
    bpm: '74 BPM',
    color: '#FF8FB8',
  },
  {
    id: 'chimes',
    title: 'Starlight Pixel Chimes',
    subtitle: 'Twinkling pentatonic music box melody',
    bpm: '82 BPM',
    color: '#75BDF5',
  },
  {
    id: 'rain',
    title: 'Skyline Soft Rain',
    subtitle: 'Gentle window rain & pastel synth pad',
    bpm: 'Ambient',
    color: '#C8B6FF',
  },
];
