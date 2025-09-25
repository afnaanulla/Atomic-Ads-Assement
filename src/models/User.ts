import { IUser } from '../types/interfaces';

export class User implements IUser {
  public readonly id: string;
  public name: string;
  public email: string;
  public teamId?: string;
  public isAdmin: boolean;
  public readonly createdAt: Date;

  constructor(
    id: string,
    name: string,
    email: string,
    isAdmin: boolean = false,
    teamId?: string
  ) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.isAdmin = isAdmin;
    this.teamId = teamId;
    this.createdAt = new Date();
  }

  public assignToTeam(teamId: string): void {
    this.teamId = teamId;
  }

  public removeFromTeam(): void {
    this.teamId = undefined;
  }

  public makeAdmin(): void {
    this.isAdmin = true;
  }

  public removeAdmin(): void {
    this.isAdmin = false;
  }

  public toJSON(): IUser {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      teamId: this.teamId,
      isAdmin: this.isAdmin,
      createdAt: this.createdAt
    };
  }
}