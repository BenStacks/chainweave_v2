  @genType
module ChainWeaveNFT = {
  module NFTMinted = Types.MakeRegister(Types.ChainWeaveNFT.NFTMinted)
  module Transfer = Types.MakeRegister(Types.ChainWeaveNFT.Transfer)
  module NFTBurned = Types.MakeRegister(Types.ChainWeaveNFT.NFTBurned)
}

@genType /** Register a Block Handler. It'll be called for every block by default. */
let onBlock: (
  Envio.onBlockOptions<Types.chain>,
  Envio.onBlockArgs<Types.handlerContext> => promise<unit>,
) => unit = (
  EventRegister.onBlock: (unknown, Internal.onBlockArgs => promise<unit>) => unit
)->Utils.magic
