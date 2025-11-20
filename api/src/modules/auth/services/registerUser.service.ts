import { ConflictException, Injectable } from '@nestjs/common';
import { HashService } from 'src/infra/plugins/hash/hash.service';
import { UserRepository } from 'src/modules/users/repositories/user.repository';
import { RegisterUserRequest } from '../controller/request/registerUser.request';
import { User } from 'src/modules/users/entities/user.entity';
import { UserRoleEnum } from 'src/modules/users/enum/userRole.enum';

@Injectable()
export class RegisterUserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly hashService: HashService,
  ) {}

  public async execute(data: RegisterUserRequest): Promise<User> {
    const { company_name, ...user_data } = data;

    const userExists = await this.userRepository.findOneBy({
      login: data.login,
    });

    if (userExists) {
      throw new ConflictException('User with this email already exists.');
    }

    const hashedPassword = await this.hashService.hash(user_data.password);

    const user = new User();
    user.name = user_data.name;
    user.login = user_data.login;
    user.password = hashedPassword;

    return this.userRepository.save(user);
  }
}
