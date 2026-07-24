import { BaseEntity } from "src/database/entities/base.entity";
import { Column, Entity } from "typeorm";

@Entity({name: "atricle"})
export class Article extends BaseEntity {
  @Column()
  title!: string;

  @Column()
  text!: string;

  @Column({nullable: true})
  backgroundImage?: string;
}
