export interface User {
    id: string;
    name: string;
    email: string;
    profileImage?: string;
    groups?: string[];
}

export interface UpdateUserDto {
    name?: string;
    email?: string;
    profileImage?: string;
    password?: string;
    groups?: string[];
}
