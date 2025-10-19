module ContractType = {
  @genType
  type t = 
    | @as("ChainWeaveNFT") ChainWeaveNFT

  let name = "CONTRACT_TYPE"
  let variants = [
    ChainWeaveNFT,
  ]
  let config = Internal.makeEnumConfig(~name, ~variants)
}

module EntityType = {
  @genType
  type t = 
    | @as("NFT") NFT
    | @as("PlatformStats") PlatformStats
    | @as("User") User
    | @as("dynamic_contract_registry") DynamicContractRegistry

  let name = "ENTITY_TYPE"
  let variants = [
    NFT,
    PlatformStats,
    User,
    DynamicContractRegistry,
  ]
  let config = Internal.makeEnumConfig(~name, ~variants)
}

let allEnums = ([
  ContractType.config->Internal.fromGenericEnumConfig,
  EntityType.config->Internal.fromGenericEnumConfig,
])
