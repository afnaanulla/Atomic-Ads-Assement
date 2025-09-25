import { ITeam } from '../types/interfaces';

export class Team implements ITeam {
  public readonly id: string;
  public name: string;
  public description?: string;
  public memberIds: string[];
  public readonly createdAt: Date;

  constructor(
    id: string,
    name: string,
    description?: string,
    memberIds: string[] = []
  ) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.memberIds = [...memberIds];
    this.createdAt = new Date();
  }

  public addMember(userId: string): void {
    if (!this.memberIds.includes(userId)) {
      this.memberIds.push(userId);
    }
  }

  public removeMember(userId: string): void {
    this.memberIds = this.memberIds.filter(id => id !== userId);
  }

  public hasMember(userId: string): boolean {
    return this.memberIds.includes(userId);
  }

  public getMemberCount(): number {
    return this.memberIds.length;
  }

  public updateDescription(description: string): void {
    this.description = description;
  }

  public toJSON(): ITeam {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      memberIds: [...this.memberIds],
      createdAt: this.createdAt
    };
  }
}