import { LINKS, RPC_ENDPOINTS, withBase } from './links';

export type SdkLanguageId = 'dart' | 'typescript' | 'go' | 'rust' | 'csharp';

export interface SdkSnippet {
  id: SdkLanguageId;
  label: string;
  packageName: string;
  installCmd: string;
  repoName: string;
  repoUrl: string;
  origin: 'Official' | 'Community';
  badge: string;
  iconSrc?: string;
  filename: string;
  code: string;
}

const WSS_URL = RPC_ENDPOINTS.primaryWss;

export const SDK_SNIPPETS: readonly SdkSnippet[] = [
  {
    id: 'dart',
    label: 'Dart',
    packageName: 'znn_sdk_dart',
    installCmd: 'dart pub add znn_sdk_dart',
    repoName: 'zenon-network/znn_sdk_dart',
    repoUrl: LINKS.sdks.dart,
    origin: 'Official',
    badge: 'Official Reference',
    filename: 'main.dart',
    code: `import 'package:znn_sdk_dart/znn_sdk_dart.dart';

Future<void> main() async {
  final znn = Zenon();
  await znn.wsClient.initialize('${WSS_URL}');

  final frontier = await znn.ledger.getFrontierMomentum();
  final addr = Address.parse('z1qxemdeddedxpyllarxxxxxxxxxxxxxxxsy3fmg');
  final info = await znn.ledger.getAccountInfoByAddress(addr);

  print('Momentum #\${frontier.height} · ZNN: \${info.znn()}');
  znn.wsClient.stop();
}`,
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    packageName: 'znn-typescript-sdk',
    installCmd: 'npm install znn-typescript-sdk',
    repoName: 'digitalSloth/znn-typescript-sdk',
    repoUrl: LINKS.sdks.typescript,
    origin: 'Community',
    badge: 'Community · Browser & Node',
    iconSrc: withBase('/img/ts.svg'),
    filename: 'index.ts',
    code: `import { Zenon, Primitives } from 'znn-typescript-sdk';

const zenon = Zenon.getInstance();
await zenon.initialize('${WSS_URL}');

const frontier = await zenon.ledger.getFrontierMomentum();
const address = Primitives.Address.parse('z1qxemdeddedxpyllarxxxxxxxxxxxxxxxsy3fmg');
const account = await zenon.ledger.getAccountInfoByAddress(address);

console.log(\`Momentum #\${frontier.height} · ZNN: \${account.znn()}\`);
zenon.clearConnection();`,
  },
  {
    id: 'go',
    label: 'Go',
    packageName: 'github.com/0x3639/znn-sdk-go',
    installCmd: 'go get github.com/0x3639/znn-sdk-go',
    repoName: '0x3639/znn-sdk-go',
    repoUrl: LINKS.sdks.go,
    origin: 'Community',
    badge: 'Community · Embedded API',
    iconSrc: withBase('/img/go.svg'),
    filename: 'main.go',
    code: `package main

import (
    "fmt"
    "github.com/0x3639/znn-sdk-go/rpc_client"
    "github.com/zenon-network/go-zenon/common/types"
)

func main() {
    client, _ := rpc_client.NewRpcClient("${WSS_URL}")
    defer client.Stop()

    momentum, _ := client.LedgerApi.GetFrontierMomentum()
    addr := types.ParseAddressPanic("z1qxemdeddedxpyllarxxxxxxxxxxxxxxxsy3fmg")
    info, _ := client.LedgerApi.GetAccountInfoByAddress(addr)
    fmt.Printf("Momentum #%d · Balances: %d\\n", momentum.Height, len(info.BalanceInfoMap))
}`,
  },
  {
    id: 'rust',
    label: 'Rust',
    packageName: 'znn-sdk-rust',
    installCmd: 'cargo add znn-sdk-rust',
    repoName: 'coinselor/znn-sdk-rust',
    repoUrl: LINKS.sdks.rust,
    origin: 'Community',
    badge: 'Community · Alpha (Tokio)',
    iconSrc: withBase('/img/rust.svg'),
    filename: 'main.rs',
    code: `use znn_sdk_rust::{Address, Zenon};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let zenon = Zenon::connect("${WSS_URL}", false).await?;
    let frontier = zenon.ledger.get_frontier_momentum().await?;
    let addr = Address::parse("z1qxemdeddedxpyllarxxxxxxxxxxxxxxxsy3fmg")?;
    let info = zenon.ledger.get_account_info_by_address(&addr).await?;

    println!("Momentum #{} · ZNN: {}", frontier.height(), info.znn());
    Ok(())
}`,
  },
  {
    id: 'csharp',
    label: 'C#',
    packageName: 'Zenon.Sdk',
    installCmd: 'dotnet add package Zenon.Sdk',
    repoName: 'hypercore-one/znn_sdk_csharp',
    repoUrl: LINKS.sdks.csharp,
    origin: 'Community',
    badge: 'Community · .NET / NuGet',
    iconSrc: withBase('/img/c.svg'),
    filename: 'Program.cs',
    code: `using Zenon;
using Zenon.Client;
using Zenon.Model.Primitives;

using var client = new WsClient("${WSS_URL}");
await client.ConnectAsync();

var zdk = new Zdk(client);
var frontier = await zdk.Ledger.GetFrontierMomentum();
var addr = Address.Parse("z1qxemdeddedxpyllarxxxxxxxxxxxxxxxsy3fmg");
var info = await zdk.Ledger.GetAccountInfoByAddress(addr);

Console.WriteLine($"Momentum #{frontier.Height} · ZNN: {info.Znn()}");`,
  },
] as const;
