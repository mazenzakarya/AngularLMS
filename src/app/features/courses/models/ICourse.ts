export interface ICourse {
    _id: string;
    title: string;
    description: string;
    price: number;
    instructorId?: string;
}