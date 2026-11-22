import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service.js";
import type {
  IAuthTokenPayload,
  IEmailConfirmationTokenPayload,
  ITokens,
} from "../token/token.interface.js";
import type { FastifyReply } from "fastify";
import * as crypto from "crypto";
import type { IStandartResponse, TForgotPasswordDto } from "types";
import { Transactional } from "@nestjs-cls/transactional";
import { IChangePasswordDto } from "./dto/token.dto.js";
import { UnauthorizedError } from "../../classes/app.error.js";

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  @Transactional()
  public async generateAuthTokens(
    payload: IAuthTokenPayload,
    res: FastifyReply,
  ): Promise<IStandartResponse> {
    const accessToken = this.jwtService.sign(
      { userId: payload.userId },
      {
        expiresIn: "15m",
        secret: this.configService.get<string>("ACCESS_TOKEN"),
      },
    );

    const refreshToken = this.jwtService.sign(
      { userId: payload.userId },
      {
        expiresIn: "7d",
        secret: this.configService.get<string>("REFRESH_TOKEN"),
      },
    );

    const hashedToken = this.hashToken(refreshToken);

    await this.prisma.token.deleteMany({
      where: { userId: payload.userId },
    });

    await this.prisma.token.create({
      data: {
        userId: payload.userId,
        token: hashedToken,
      },
    });

    return this.buildTokensResponse({ accessToken, refreshToken }, res);
  }

  public findUserRefreshTokenByUserId(userId: string) {
    return this.prisma.token.findFirst({
      where: {
        userId,
      },
    });
  }

  public async refreshTokens(
    rawRefreshToken: string,
    res: FastifyReply,
  ): Promise<IStandartResponse> {
    let payload: IAuthTokenPayload;
    try {
      payload = this.jwtService.verify(rawRefreshToken, {
        secret: this.configService.get<string>("REFRESH_TOKEN"),
      });
    } catch {
      throw new UnauthorizedError("Invalid or expired refresh token");
    }

    const hashedToken = this.hashToken(rawRefreshToken);
    const existingToken = await this.prisma.token.findFirst({
      where: {
        userId: payload.userId,
        token: hashedToken,
      },
    });

    if (!existingToken) {
      await this.prisma.token.deleteMany({
        where: { userId: payload.userId },
      });
      throw new UnauthorizedError(
        "Access revoked due to security violation",
      );
    }

    return this.generateAuthTokens(
      { userId: payload.userId, email: payload.email },
      res,
    );
  }

  public async logout(
    userId: string,
    res: FastifyReply,
  ): Promise<IStandartResponse> {
    await this.prisma.token.deleteMany({
      where: { userId },
    });

    res.clearCookie("accessToken", { path: "/" });
    res.clearCookie("refreshToken", { path: "/" });

    return { message: "Logged out successfully" };
  }

  private hashToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  }

  private buildTokensResponse(
    dto: ITokens,
    res: FastifyReply,
  ): IStandartResponse {
    const isProduction = this.configService.get("NODE_ENV") === "production";
    res.clearCookie("accessToken", { path: "/" });
    res.clearCookie("refreshToken", { path: "/" });

    res.setCookie("accessToken", dto.accessToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      maxAge: 15 * 60 * 1000,
      path: "/",
    });

    res.setCookie("refreshToken", dto.refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    return { message: "OK." };
  }

  public generateEmailConfirmationToken(email: string): string {
    return this.jwtService.sign(
      { email },
      {
        expiresIn: "1d",
        secret: this.configService.getOrThrow("EMAIL_CONFIRMATION_TOKEN"),
      },
    );
  }

  public generateChangePasswordToken(dto: IChangePasswordDto) {
    return this.jwtService.sign(dto, {
      secret: this.configService.getOrThrow("CHANGE_PASSWORD_TOKEN"),
    });
  }

  public generateForgotPasswordToken(dto: TForgotPasswordDto) {
    return this.jwtService.sign(dto, {
      secret: this.configService.getOrThrow("FORGOT_PASSWORD_TOKEN"),
    });
  }

  public verifyChangePasswordToken(token: string): IChangePasswordDto {
    return this.jwtService.verify(token, {
      secret: this.configService.getOrThrow("CHANGE_PASSWORD_TOKEN"),
    });
  }

  public verifyEmailConfirmationToken(token: string): { email: string } {
    return this.jwtService.verify(token, {
      secret: this.configService.getOrThrow("EMAIL_CONFIRMATION_TOKEN"),
    });
  }

  public verifyForgotPasswordToken(token: string): { email: string } {
    return this.jwtService.verify(token, {
      secret: this.configService.getOrThrow("FORGOT_PASSWORD_TOKEN"),
    });
  }

  public async validateAuthToken(token: string): Promise<IAuthTokenPayload> {
    return this.jwtService.verify(token, {
      secret: this.configService.getOrThrow("ACCESS_TOKEN"),
    });
  }
}
