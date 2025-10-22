@val external require: string => unit = "require"

let registerContractHandlers = (
  ~contractName,
  ~handlerPathRelativeToRoot,
  ~handlerPathRelativeToConfig,
) => {
  try {
    require(`../${Path.relativePathToRootFromGenerated}/${handlerPathRelativeToRoot}`)
  } catch {
  | exn =>
    let params = {
      "Contract Name": contractName,
      "Expected Handler Path": handlerPathRelativeToConfig,
      "Code": "EE500",
    }
    let logger = Logging.createChild(~params)

    let errHandler = exn->ErrorHandling.make(~msg="Failed to import handler file", ~logger)
    errHandler->ErrorHandling.log
    errHandler->ErrorHandling.raiseExn
  }
}

%%private(
  let makeGeneratedConfig = () => {
    let chains = [
      {
        let contracts = [
          {
            InternalConfig.name: "ChainWeaveNFT",
            abi: Types.ChainWeaveNFT.abi,
            addresses: [
              "0x8D845bAb6cCaE67f0F60453e4e736d48D925f167"->Address.Evm.fromStringOrThrow
,
            ],
            events: [
              (Types.ChainWeaveNFT.NFTMinted.register() :> Internal.eventConfig),
              (Types.ChainWeaveNFT.Transfer.register() :> Internal.eventConfig),
              (Types.ChainWeaveNFT.NFTBurned.register() :> Internal.eventConfig),
            ],
            startBlock: None,
          },
        ]
        let chain = ChainMap.Chain.makeUnsafe(~chainId=10143)
        {
          InternalConfig.confirmedBlockThreshold: 200,
          startBlock: 44209159,
          id: 10143,
          contracts,
          sources: NetworkSources.evm(~chain, ~contracts=[{name: "ChainWeaveNFT",events: [Types.ChainWeaveNFT.NFTMinted.register(), Types.ChainWeaveNFT.Transfer.register(), Types.ChainWeaveNFT.NFTBurned.register()],abi: Types.ChainWeaveNFT.abi}], ~hyperSync=None, ~allEventSignatures=[Types.ChainWeaveNFT.eventSignatures]->Belt.Array.concatMany, ~shouldUseHypersyncClientDecoder=true, ~rpcs=[{url: "https://testnet-rpc.monad.xyz", sourceFor: Sync, syncConfig: {}}], ~lowercaseAddresses=false)
        }
      },
      {
        let contracts = [
          {
            InternalConfig.name: "ChainWeaveNFT",
            abi: Types.ChainWeaveNFT.abi,
            addresses: [
              "0xBc0E4fAdcfD447D084C2EC66D5265d7F714eDdCE"->Address.Evm.fromStringOrThrow
,
            ],
            events: [
              (Types.ChainWeaveNFT.NFTMinted.register() :> Internal.eventConfig),
              (Types.ChainWeaveNFT.Transfer.register() :> Internal.eventConfig),
              (Types.ChainWeaveNFT.NFTBurned.register() :> Internal.eventConfig),
            ],
            startBlock: None,
          },
        ]
        let chain = ChainMap.Chain.makeUnsafe(~chainId=11155111)
        {
          InternalConfig.confirmedBlockThreshold: 200,
          startBlock: 7373000,
          id: 11155111,
          contracts,
          sources: NetworkSources.evm(~chain, ~contracts=[{name: "ChainWeaveNFT",events: [Types.ChainWeaveNFT.NFTMinted.register(), Types.ChainWeaveNFT.Transfer.register(), Types.ChainWeaveNFT.NFTBurned.register()],abi: Types.ChainWeaveNFT.abi}], ~hyperSync=None, ~allEventSignatures=[Types.ChainWeaveNFT.eventSignatures]->Belt.Array.concatMany, ~shouldUseHypersyncClientDecoder=true, ~rpcs=[{url: "https://sepolia.drpc.org", sourceFor: Sync, syncConfig: {}}], ~lowercaseAddresses=false)
        }
      },
    ]

    Config.make(
      ~shouldRollbackOnReorg=true,
      ~shouldSaveFullHistory=false,
      ~isUnorderedMultichainMode=false,
      ~chains,
      ~enableRawEvents=false,
      ~batchSize=?Env.batchSize,
      ~preloadHandlers=false,
      ~lowercaseAddresses=false,
      ~shouldUseHypersyncClientDecoder=true,
    )
  }

  let config: ref<option<Config.t>> = ref(None)
)

let registerAllHandlers = () => {
  let configWithoutRegistrations = makeGeneratedConfig()
  EventRegister.startRegistration(
    ~ecosystem=configWithoutRegistrations.ecosystem,
    ~multichain=configWithoutRegistrations.multichain,
    ~preloadHandlers=configWithoutRegistrations.preloadHandlers,
  )

  registerContractHandlers(
    ~contractName="ChainWeaveNFT",
    ~handlerPathRelativeToRoot="src/EventHandlers.js",
    ~handlerPathRelativeToConfig="src/EventHandlers.js",
  )

  let generatedConfig = {
    // Need to recreate initial config one more time,
    // since configWithoutRegistrations called register for event
    // before they were ready
    ...makeGeneratedConfig(),
    registrations: Some(EventRegister.finishRegistration()),
  }
  config := Some(generatedConfig)
  generatedConfig
}

let getConfig = () => {
  switch config.contents {
  | Some(config) => config
  | None => registerAllHandlers()
  }
}

let getConfigWithoutRegistrations = makeGeneratedConfig
