import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy, ExtractJwt } from "passport-jwt";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor() {
        super({
           jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
           ignoreExpiration: false,
           secretOrKey: process.env.JWT_ACCESS_TOKEN_SECRET || 'access_secret' 
        });
    }

    async validate(payload: any) {
        // Normalize the returned user object so controllers can read `req.user.id`
        // payload is expected to contain { sub, username, ... }
        return {
            id: payload.sub,
            username: payload.username,
            address: payload.address,
            occupation: payload.occupation,
            fullname: payload.fullname,
            role: payload.role,
        };
    }
}
