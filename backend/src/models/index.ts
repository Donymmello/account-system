import { Perfil } from "./perfil.model";
import { Permissao } from "./permissao.model";
import { PerfilPermissao } from "./perfilPermissao.model";
import { Usuario } from "./usuario.model";

Perfil.belongsToMany(Permissao, {
  through: PerfilPermissao,

  foreignKey: "perfil_id",

  otherKey: "permissao_id",

  as: "permissoes",
});

Permissao.belongsToMany(Perfil, {
  through: PerfilPermissao,

  foreignKey: "permissao_id",

  otherKey: "perfil_id",

  as: "perfis",
});

Perfil.hasMany(Usuario, {
  foreignKey: "perfil_id",

  as: "usuarios",
});

Usuario.belongsTo(Perfil, {
  foreignKey: "perfil_id",

  as: "perfil",
});

export {
  Perfil,
  Permissao,
  PerfilPermissao,
  Usuario,
};