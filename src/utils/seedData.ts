import { User } from '../models/User';
import { Team } from '../models/Team';
import { UserRepository } from '../repositories/UserRepository';
import { TeamRepository } from '../repositories/TeamRepository';
import { v4 as uuidv4 } from 'uuid';

export async function seedData(
  userRepo: UserRepository,
  teamRepo: TeamRepository
): Promise<void> {
  console.log('🌱 Seeding initial data...');

  // Create teams first
  const engineeringTeam = new Team(
    'team-engineering',
    'Engineering',
    'Software development and technical infrastructure team'
  );

  const marketingTeam = new Team(
    'team-marketing',
    'Marketing',
    'Product marketing and customer acquisition team'
  );

  const opsTeam = new Team(
    'team-operations',
    'Operations',
    'Business operations and support team'
  );

  await teamRepo.save(engineeringTeam);
  await teamRepo.save(marketingTeam);
  await teamRepo.save(opsTeam);

  // Create admin users
  const adminUser1 = new User(
    'admin-1',
    'Alice Admin',
    'alice.admin@company.com',
    true
  );

  const adminUser2 = new User(
    'admin-2',
    'Bob Administrator',
    'bob.admin@company.com',
    true
  );

  // Create regular users
  const users = [
    // Engineering team
    new User('user-eng-1', 'Charlie Developer', 'charlie.dev@company.com', false, 'team-engineering'),
    new User('user-eng-2', 'Diana Engineer', 'diana.eng@company.com', false, 'team-engineering'),
    new User('user-eng-3', 'Eve Coder', 'eve.coder@company.com', false, 'team-engineering'),
    
    // Marketing team
    new User('user-mkt-1', 'Frank Marketing', 'frank.marketing@company.com', false, 'team-marketing'),
    new User('user-mkt-2', 'Grace Campaign', 'grace.campaign@company.com', false, 'team-marketing'),
    
    // Operations team
    new User('user-ops-1', 'Henry Operations', 'henry.ops@company.com', false, 'team-operations'),
    new User('user-ops-2', 'Ivy Support', 'ivy.support@company.com', false, 'team-operations'),
    
    // No team users
    new User('user-freelance-1', 'Jack Freelance', 'jack.freelance@company.com'),
    new User('user-contractor-1', 'Kate Contractor', 'kate.contractor@company.com')
  ];

  // Save admin users
  await userRepo.save(adminUser1);
  await userRepo.save(adminUser2);

  // Save regular users and add them to their teams
  for (const user of users) {
    await userRepo.save(user);
    
    if (user.teamId) {
      const team = await teamRepo.findById(user.teamId);
      if (team) {
        team.addMember(user.id);
        await teamRepo.save(team);
      }
    }
  }

  console.log(`👥 Created ${users.length + 2} users`);
  console.log(`🏢 Created 3 teams`);
  console.log(`🔑 Admin users: alice.admin@company.com, bob.admin@company.com`);
  console.log('✅ Seed data created successfully');
}