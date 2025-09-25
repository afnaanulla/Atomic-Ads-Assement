import { BaseRepository } from './BaseRepository';
import { User } from '../models/User';

export class UserRepository extends BaseRepository<User> {
  public async findByEmail(email: string): Promise<User | null> {
    const users = Array.from(this.items.values());
    return users.find(user => user.email === email) || null;
  }

  public async findByTeamId(teamId: string): Promise<User[]> {
    return this.filterItems(user => user.teamId === teamId);
  }

  public async findAdmins(): Promise<User[]> {
    return this.filterItems(user => user.isAdmin);
  }

  public async findNonAdmins(): Promise<User[]> {
    return this.filterItems(user => !user.isAdmin);
  }

  public async findByIds(ids: string[]): Promise<User[]> {
    const users: User[] = [];
    for (const id of ids) {
      const user = this.items.get(id);
      if (user) {
        users.push(user);
      }
    }
    return users;
  }
}