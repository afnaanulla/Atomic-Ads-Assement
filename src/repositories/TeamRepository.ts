import { BaseRepository } from './BaseRepository';
import { Team } from '../models/Team';

export class TeamRepository extends BaseRepository<Team> {
  public async findByName(name: string): Promise<Team | null> {
    const teams = Array.from(this.items.values());
    return teams.find(team => team.name.toLowerCase() === name.toLowerCase()) || null;
  }

  public async findByMemberId(memberId: string): Promise<Team[]> {
    return this.filterItems(team => team.hasMember(memberId));
  }

  public async findByIds(ids: string[]): Promise<Team[]> {
    const teams: Team[] = [];
    for (const id of ids) {
      const team = this.items.get(id);
      if (team) {
        teams.push(team);
      }
    }
    return teams;
  }
}