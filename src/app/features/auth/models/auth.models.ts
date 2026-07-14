export interface ApiResponse<T> {
    statusCode: number;
    message: string;
    data: T;
}

export interface LoginResponse {
    jwt?: string;
    accessToken?: string;
    token?: string;
    refreshToken?: string;
    refreshedToken?: string;
    refresh_token?: string;
}

export interface RefreshResponse {
    jwt?: string;
    accessToken?: string;
    token?: string;
    refreshToken?: string;
    refreshedToken?: string;
    refresh_token?: string;
}

export interface RegisterDto {
    name: string;
    email: string;
    password: string;
    groupsIds?: string[];
    image?: File | null;
}

export interface StoredAuth {
    accessToken: string | null;
    refreshToken: string | null;
    user?: any;
}
