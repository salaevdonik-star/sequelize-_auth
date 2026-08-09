import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import {
  CreateAuthDto,
  CreateLoginDto,
  VerifyDto,
} from "./dto/create-auth.dto";
import { Auth } from "./entities/auth.entity";
import * as nodemailer from "nodemailer";
import * as bcrypt from "bcrypt";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class AuthService {
  private transporter: nodemailer.Transporter;

  constructor(
    @InjectRepository(Auth) private authRepo: Repository<Auth>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {
    this.transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: this.configService.get<string>("GOOGLE_EMAIL")!,
        pass: this.configService.get<string>("GOOGLE_PASS")!,
      },
    });
  }

  async register(createAuthDto: CreateAuthDto): Promise<string> {
    const { username, email, password } = createAuthDto;

    const foundedUser = await this.authRepo.findOne({ where: { email } });

    if (foundedUser) throw new UnauthorizedException("User already exists");

    const randomCode = Array.from({ length: 6 }, () =>
      Math.floor(Math.random() * 10),
    ).join("");

    const hashPassword = await bcrypt.hash(password, 12);

    const user = this.authRepo.create({
      username,
      email,
      password: hashPassword,
      code: randomCode,
      otpTime: Date.now() + 120000,
    });

    await this.authRepo.save(user);

    await this.transporter.sendMail({
      from: "salaevdonik@gmail.com",
      to: email,
      subject: "Verification Code",
      text: `Your verification code: ${randomCode}`,
    });

    return "Registered. Please check your email.";
  }

  async login(createLoginDto: CreateLoginDto): Promise<string> {
    const { email, password } = createLoginDto;

    const foundedUser = await this.authRepo.findOne({ where: { email } });

    if (!foundedUser) throw new NotFoundException("User not found");

    if (foundedUser.password) {
      const compare = await bcrypt.compare(password, foundedUser.password);

      if (!compare) {
        throw new UnauthorizedException("Invalid Password");
      }

      const randomCode = Array.from({ length: 6 }, () =>
        Math.floor(Math.random() * 10),
      ).join("");

      await this.authRepo.update(foundedUser.id, {
        code: randomCode,
        otpTime: Date.now() + 120000,
      });

      await this.transporter.sendMail({
        from: "salaevdonik@gmail.com",
        to: email,
        subject: "Login Verification Code",
        text: `Your login code: ${randomCode}`,
      });

      return "Please check your email";
    } else {
      throw new UnauthorizedException("Password not found");
    }
  }

  async verify(verifyDto: VerifyDto) {
    const { email, code } = verifyDto;

    const foundedUser = await this.authRepo.findOne({ where: { email } });

    if (!foundedUser) throw new NotFoundException("User not found");

    if (!foundedUser.code) throw new UnauthorizedException("Code not found");

    if (foundedUser.otpTime && foundedUser.otpTime < Date.now()) {
      throw new UnauthorizedException("OTP expired");
    }

    if (foundedUser.code !== code) {
      throw new UnauthorizedException("Wrong OTP");
    }

    await this.authRepo.update(foundedUser.id, { code: "", otpTime: 0 });

    const payload = {
      id: foundedUser.id,
      email: foundedUser.email,
      role: foundedUser.role,
    };

    return {
      token: await this.jwtService.signAsync(payload),
    };
  }

  // google-auth
  async google(googleData: any) {
    const { email, profilePicture, lastname, firstname } = googleData;

    const foundedUser = await this.authRepo.findOne({ where: { email } });

    if (foundedUser) {
      const payload = {
        id: foundedUser.id,
        email: foundedUser.email,
        role: foundedUser.role,
      };

      return {
        token: await this.jwtService.signAsync(payload),
      };
    } else {
      const user = this.authRepo.create({
        email,
        lastname,
        firstname,
        profilePicture,
      });

      await this.authRepo.save(user);

      const result = await this.authRepo.findOne({where: {email}})
       return {
        token: await this.jwtService.signAsync({id: result?.id, email: result?.email, role: result?.role }),
      };
    }
  }
}
