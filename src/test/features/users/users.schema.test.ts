import { describe, expect, it } from 'vitest';
import { id } from '../../../main/config/i18n/id';
import { createUserFormSchema } from '../../../main/features/users/users.schema';

describe('features/users/users.schema', () => {
  it('validates create and edit user forms', () => {
    const createSchema = createUserFormSchema(id, false);
    expect(
      createSchema.safeParse({
        username: 'alice',
        email: '',
        password: 'secret12',
        idRole: 'r1',
        isActive: true,
      }).success,
    ).toBe(true);

    expect(
      createSchema.safeParse({
        username: 'alice',
        email: 'bad-email',
        password: 'secret12',
        idRole: 'r1',
        isActive: true,
      }).success,
    ).toBe(false);
  });
});
