# Orbitarium

A Windows live wallpaper engine with **90 animated destinations**, a separate 3D browser explorer, and 90 still wallpapers at 3840 × 2160. Earth turns under a fixed caption, Saturn's rings drift through the frame, and a new pair of destinations appears every 15 minutes on a two-monitor setup.

**[Download Orbitarium for Windows x64](https://github.com/ZakriaComputerEngineer/Orbitarium/releases/latest/download/Orbitarium-Windows-x64.zip)** · [Releases and checksums](https://github.com/ZakriaComputerEngineer/Orbitarium/releases/latest) · [Browse the 4K images](media/Lock)

![Earth, Cosmic Cliffs, Saturn, Io, Triangulum and the Cassiopeia A remnant](docs/gallery.jpg)

## New in 1.2.0

Every live wallpaper now moves. Try Proxima Centauri for a rotating red dwarf with a glowing arc, then switch to the Whirlpool Galaxy or Jellyfish Nebula for a slow camera glide. The foreground stars drift independently while the caption stays fixed. The guide distinguishes modeled rotation from camera movement over still imagery.

## Spacecraft and weather

Watch auroras and lightning over Earth, wind bands on Jupiter, dust on Mars and volcanic glows on Io. Look for the ISS and Hubble over Earth, Juno at Jupiter and Cassini at Saturn. The live wallpaper includes [11 NASA spacecraft models](credits/Spacecraft.txt) across 27 scenes, plus nearby moons. One spacecraft passes at a time, with quiet gaps. Timing, scale and paths are illustrative and include historical missions. All models load offline.

**Upgrading from an earlier version?** Exit Orbitarium from the tray, extract the new ZIP into a fresh folder and launch the new executable. Update any Startup shortcut to point to it.

## Start in three steps

1. Download **Orbitarium-Windows-x64.zip** from the link above. Choose this file under **Assets** on the release page. GitHub's automatic source archives require a build.
2. Right-click the ZIP, select **Extract All**, and choose a folder you intend to keep, such as Pictures → Orbitarium. Keep the extracted files together.
3. Double-click **Orbitarium.exe** as a regular user. Press **Win + D** to see the desktop. Right-click the blue planet in the taskbar notification area for controls. Check the **^** overflow menu if it is hidden.

The app opens behind the icons. There is no setup wizard, account, token, subscription, or need to keep a browser open. The package is unsigned. Verify the release checksum before opening it. If Windows or your organization blocks it, keep the protections in place and review the source with your administrator.

**Requirements** — Windows 11 x64, the [Microsoft Edge WebView2 Evergreen Runtime](https://developer.microsoft.com/microsoft-edge/webview2/), and hardware supporting WebGL. The desktop integration uses an undocumented Explorer wallpaper layer. Windows updates and alternative shells can affect it. The live view adapts to your monitor, up to 3840 pixels wide. Source image detail varies.

## Make it yours

| Tray control | What it does |
| --- | --- |
| Next destination | Shuffle immediately |
| Main display | Pick a world by category |
| Destination guide | Open the local thumbnail gallery. Click a thumbnail for a browser preview |
| Motion speed | Choose 0.5×, 1×, 2× or 4× |
| Pause motion | Freeze the current animation |
| Shuffle every 15 minutes | Toggle automatic changes. Turn it off to keep a favorite |
| Pause behind maximized apps | Reduce rendering while an app covers the desktop |
| Match lock screen to main display | Optional for the current session. Windows receives a still image, which can remain after exit |
| Exit to static slideshow | Close Orbitarium and reveal your existing Windows background |

**46 scenes have animated subjects** including stars, planets, moons and the accretion disk around Sagittarius A*. The other **44 use simulated camera motion** over deep-space imagery. These are artistic views. The separate 4K wallpapers and Windows lock screen remain still. The shuffle uses different scenes on separate displays, favors rotating worlds at startup and wake, and avoids repeats until the pool is exhausted during normal playback.

### Start automatically, if you want

Press **Win + R**, enter `shell:startup`, and press Enter. Put a **shortcut** to the extracted Orbitarium.exe in that folder. To undo this, remove just the shortcut. Windows can delay Startup apps after sign-in.

### Use the other downloads and views

- **4K wallpapers** — The extracted app includes all 90 in `universe\Lock`. In the source tree they are in `media\Lock`. To use them without animation, choose Windows Settings → Personalization → Background → Slideshow and browse to that folder.
- **3D explorer** — Open `Explorer.html` in Chrome or Edge. This separate 13-destination flight simulator includes optional ambient audio. Drag to look around, scroll to approach, or use W/A/S/D and Q/E. Press G for destinations, H for the HUD and R to recenter. Click a world to read about it.
- **Full collection** — Open `universe\Guide.html` to preview any of the 90 scenes. The guide works offline. External links to NASA require internet access.

## Troubleshooting

- **A scene looks still.** Select Earth from Main display → Solar System. Check Pause motion and Pause behind maximized apps, then show the desktop.
- **Nothing appears.** Check the tray, verify WebView2 is installed, and confirm you extracted the entire ZIP. Exit other wallpaper programs before retrying. If Explorer restarted, give the app a moment to reconnect, or exit and relaunch.
- **Removing Orbitarium.** Exit from the tray and remove any startup shortcut you created. You can then remove the extracted folder and the optional local data folder `%LOCALAPPDATA%\Orbitarium`. If you enabled lock-screen changes, choose your preferred picture in Windows Settings → Personalization → Lock screen.

The app stores its WebView2 profile, last scene IDs and status log locally. It does not install a service, create a scheduled task, change timeouts, move desktop files, or request sign-in credentials. Lock-screen changes are off by default. Avoid sharing unedited diagnostic logs publicly.

## Build from source

Use Windows 11 x64 with Node.js 20 or newer and PowerShell. Windows supplies the .NET Framework compiler and Windows metadata used by this build. No GitHub token is needed.

```powershell
git clone https://github.com/ZakriaComputerEngineer/Orbitarium.git
Set-Location Orbitarium
.\build.ps1
.\dist\Orbitarium.exe
```

The script downloads the pinned Microsoft WebView2 SDK from NuGet and verifies its SHA-256 before extraction. Use a fresh checkout or rename an existing dist folder before rebuilding. For browser-only output, run `node build.cjs`. No npm install is required.

To test the shuffle without attaching a wallpaper, use `Start-Process .\dist\Orbitarium.exe -ArgumentList '--verify' -Wait` and inspect `dist\schedule-test.txt`. The test simulates 450 pairs. To verify a download, run `Get-FileHash .\Orbitarium-Windows-x64.zip -Algorithm SHA256` and compare the result with SHA256SUMS.txt on the release.

## Artwork and credits

The original collection combines Solar System Scope maps, NASA and partner telescope imagery, Celestia community maps, and artist interpretations. Illustrations are labeled. Some surface maps include reconstructed terrain. Colors can represent non-visible wavelengths. The black hole disk is a NASA simulation.

See [source credits](credits/Sources.txt), [Celestia attribution](credits/Celestia.txt) and [licensing](LICENSE.md) before reusing any media. This project is independent of NASA, ESA, Microsoft and Celestia.
