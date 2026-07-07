export interface Puja {
    id: string;
    name: string;
    description: string;
    price: number;
    duration: string; // e.g., "2 hours"
    imageId: string; // For placeholder generation or mapping
}

export const PUJAS: Puja[] = [
    {
        id: '1',
        name: 'Satyanarayan Puja',
        description: 'Seek blessings for prosperity and well-being with the divine Satyanarayan Katha.',
        price: 2100,
        duration: '2-3 hours',
        imageId: 'satyanarayan',
    },
    {
        id: '2',
        name: 'Ganesh Puja',
        description: 'Begin new ventures with the blessings of Lord Ganesha, the remover of obstacles.',
        price: 1500,
        duration: '1-2 hours',
        imageId: 'ganesh',
    },
    {
        id: '3',
        name: 'Griha Pravesh',
        description: 'Consecrate your new home with traditional rituals for peace and happiness.',
        price: 5100,
        duration: '3-4 hours',
        imageId: 'griha-pravesh',
    },
    {
        id: '4',
        name: 'Rudra Abhishek',
        description: 'Appease Lord Shiva with the powerful Rudra Abhishek for health and protection.',
        price: 3100,
        duration: '2 hours',
        imageId: 'rudra',
    },
];
