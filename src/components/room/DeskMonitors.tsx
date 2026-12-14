import React from 'react';
import { useCustomization } from '../../editor/CustomizationContext';
import { useOS } from '../../os/OSContext';
import { ThemeMode, TooltipInfo } from '../../types/workspace';

interface DeskMonitorsProps {
  theme: ThemeMode;
  typingPulse: number;
  onOpenCode: () => void;
  onOpenDashboard: () => void;
  onOpenProjects: () => void;
  onHover: (info: TooltipInfo | null) => void;
  showHotspots: boolean;
}

const WALLPAPER_BG: Record<string, string> = {
  'pastel-pink': '#2C1F3E',
  'baby-blue': '#1B2A4A',
  lavender: '#251F47',
  midnight: '#151932',
};

export const DeskMonitors: React.FC<DeskMonitorsProps> = ({
  theme,
  onOpenCode,
  onOpenDashboard,
  onOpenProjects,
  onHover,
  showHotspots,
}) => {
  const isNight = theme === 'night';
  const { vfsNodes, activeCodeFileId, notes, githubUser, githubRepos, lastPreviewFileName } = useOS();
  const { devRoomConfig } = useCustomization();

  const screenBg = WALLPAPER_BG[devRoomConfig.monitorWallpaper] ?? '#231D42';
  const fileList = vfsNodes.filter((n) => n.type === 'file');
  const activeFile = fileList.find((f) => f.id === activeCodeFileId) ?? fileList[0] ?? null;
  const realCodeLines = activeFile
    ? (activeFile.content ?? '').split('\n').slice(0, 6)
    : [];

  const showLeftMonitor = devRoomConfig.monitorCount >= 2;
  const showRightMonitor = devRoomConfig.monitorCount >= 3;

  return (
    <g className="pixel-crisp">
      {/* ==================== DESK STRUCTURE (CUSTOMIZABLE COLOR & RGB) ==================== */}
      <rect
        x="156"
        y="622"
        width="1128"
        height="18"
        fill={isNight ? '#0E0B1E' : '#C9B5EB'}
        opacity="0.55"
      />

      {/* Left Desk Drawer Cabinet */}
      <rect x="180" y="618" width="166" height="190" fill={isNight ? '#3C3266' : '#FFF4F9'} />
      <rect x="180" y="618" width="166" height="6" fill={devRoomConfig.deskColor} />
      {[636, 694, 752].map((dy, idx) => (
        <g key={dy}>
          <rect
            x="194"
            y={dy}
            width="138"
            height="46"
            fill={isNight ? '#4B3E7D' : idx % 2 === 0 ? '#FFE6F0' : '#EBF6FF'}
          />
          <rect
            x="242"
            y={dy + 19}
            width="42"
            height="7"
            fill={idx % 2 === 0 ? devRoomConfig.rgbColor : '#75BDF5'}
          />
        </g>
      ))}
      <rect x="192" y="808" width="16" height="10" fill={isNight ? '#6E5DAB' : '#C8B6FF'} />
      <rect x="318" y="808" width="16" height="10" fill={isNight ? '#6E5DAB' : '#C8B6FF'} />

      {/* Right Desk Leg / PC Stand Frame */}
      <rect x="1084" y="618" width="176" height="190" fill={isNight ? '#352C5C' : '#F4ECFF'} />
      <rect x="1096" y="796" width="152" height="12" fill={devRoomConfig.deskColor} />
      <rect x="1096" y="808" width="16" height="10" fill={isNight ? '#6E5DAB' : '#C8B6FF'} />
      <rect x="1232" y="808" width="16" height="10" fill={isNight ? '#6E5DAB' : '#C8B6FF'} />

      {/* Main Desktop Surface */}
      <polygon
        points="160,548 1280,548 1298,604 142,604"
        fill={isNight ? '#4F4182' : devRoomConfig.deskColor}
      />
      <polygon
        points="168,554 1272,554 1288,598 152,598"
        fill={isNight ? '#5C4D94' : '#FFF8F5'}
        opacity="0.78"
      />
      <rect x="142" y="604" width="1156" height="18" fill={isNight ? '#3C3169' : devRoomConfig.deskColor} />
      <rect x="142" y="618" width="1156" height="5" fill={devRoomConfig.rgbColor} />

      {/* Underside RGB Ambient Glow */}
      <rect
        x="180"
        y="623"
        width="1080"
        height="18"
        fill={devRoomConfig.rgbColor}
        opacity={isNight ? 0.42 : 0.25}
      />

      {/* Pastel Desk Mat */}
      <polygon
        points="466,562 974,562 992,598 448,598"
        fill={isNight ? '#312659' : '#E2D4FF'}
      />
      <polygon
        points="472,566 968,566 984,594 456,594"
        fill={isNight ? '#3E316E' : '#F3EBFF'}
      />

      {/* ==================== MONITOR 1 (LEFT) — REAL VFS CODE EDITOR ==================== */}
      {showLeftMonitor && (
        <g>
          <rect x="366" y="514" width="24" height="44" fill={isNight ? '#5B4C8F' : '#D5C7F7'} />
          <rect x="334" y="552" width="88" height="10" fill={isNight ? '#6E5DAB' : '#FFFFFF'} />
          <rect x="334" y="558" width="88" height="4" fill={devRoomConfig.rgbColor} />

          <g
            className="interactive-hotspot animate-monitor-glow"
            role="button"
            tabIndex={0}
            aria-label="Open DreamCode Studio on Virtual Computer"
            onClick={onOpenCode}
            onMouseEnter={() =>
              onHover({
                title: 'Monitor 1 · DreamCode Studio',
                hint: activeFile
                  ? `Open file: ${activeFile.name} — Click to edit & run`
                  : 'Empty workspace — Click to launch real Code Editor',
                accent: 'pink',
              })
            }
            onMouseLeave={() => onHover(null)}
          >
            <rect x="242" y="346" width="272" height="172" fill={isNight ? '#57488C' : '#FFFFFF'} />
            <rect x="246" y="350" width="264" height="164" fill="#FFD1E3" />
            <rect x="252" y="356" width="252" height="148" fill={screenBg} />
            <rect x="252" y="356" width="252" height="18" fill="#2F2757" />
            <rect x="260" y="362" width="6" height="6" fill="#FF6FAE" />
            <rect x="270" y="362" width="6" height="6" fill="#FFD1E3" />
            <rect x="280" y="362" width="6" height="6" fill="#75BDF5" />
            <text
              x="296"
              y="368"
              fill="#FFD1E3"
              fontFamily="'JetBrains Mono', monospace"
              fontSize="8.5"
              fontWeight="600"
            >
              {activeFile ? activeFile.name.slice(0, 22) : 'DreamCode Studio'}
            </text>

            {activeFile ? (
              realCodeLines.length > 0 && realCodeLines.some((l) => l.trim().length > 0) ? (
                realCodeLines.map((line, idx) => (
                  <text
                    key={idx}
                    x="262"
                    y={392 + idx * 16}
                    fill={idx % 2 === 0 ? '#D9EEFF' : '#FF9FCB'}
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize="8.5"
                  >
                    {line.slice(0, 32)}
                  </text>
                ))
              ) : (
                <text
                  x="378"
                  y="436"
                  textAnchor="middle"
                  fill="#A8D8FF"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize="9"
                >
                  (empty file — click to write code)
                </text>
              )
            ) : (
              <g>
                <text
                  x="378"
                  y="424"
                  textAnchor="middle"
                  fill="#FFF8F5"
                  fontFamily="'Silkscreen', monospace"
                  fontSize="9"
                >
                  NO FILES YET
                </text>
                <text
                  x="378"
                  y="444"
                  textAnchor="middle"
                  fill="#A8D8FF"
                  fontFamily="'Nunito', sans-serif"
                  fontSize="9.5"
                >
                  Click to open IDE
                </text>
              </g>
            )}

            <rect x="252" y="492" width="252" height="12" fill="#32285E" />
            <text
              x="260"
              y="501"
              fill="#A8D8FF"
              fontFamily="'JetBrains Mono', monospace"
              fontSize="7.5"
            >
              VFS: {fileList.length} file(s) saved
            </text>
            <rect x="372" y="509" width="12" height="3" fill={devRoomConfig.rgbColor} />

            {showHotspots && (
              <circle
                cx="378"
                cy="430"
                r="24"
                fill="none"
                stroke="#FF6FAE"
                strokeWidth="3"
                strokeDasharray="6 4"
                className="animate-hotspot-ring"
              />
            )}
          </g>
        </g>
      )}

      {/* ==================== MONITOR 2 (CENTER) — REAL DESKTOP OS & GITHUB ==================== */}
      <g>
        <rect x="704" y="514" width="32" height="46" fill={isNight ? '#5B4C8F' : '#D5C7F7'} />
        <rect x="664" y="554" width="112" height="10" fill={isNight ? '#6E5DAB' : '#FFFFFF'} />
        <rect x="664" y="560" width="112" height="4" fill="#75BDF5" />

        <g
          className="interactive-hotspot animate-monitor-glow"
          role="button"
          tabIndex={0}
          aria-label="Open Virtual Computer Desktop OS and GitHub"
          onClick={onOpenDashboard}
          onMouseEnter={() =>
            onHover({
              title: 'Main Display · DreamOS & GitHub',
              hint: githubUser
                ? `Connected @${githubUser.login} (${githubUser.public_repos} repos) — Click to open Desktop OS`
                : 'GitHub not connected — Click to launch Virtual Computer',
              accent: 'blue',
            })
          }
          onMouseLeave={() => onHover(null)}
        >
          <rect x="542" y="328" width="356" height="190" fill={isNight ? '#57488C' : '#FFFFFF'} />
          <rect x="546" y="332" width="348" height="182" fill="#A8D8FF" />
          <rect x="552" y="338" width="336" height="166" fill={screenBg} />

          {/* Header */}
          <rect x="552" y="338" width="336" height="20" fill="#2D2654" />
          <rect x="560" y="344" width="8" height="8" fill="#FF8FB8" />
          <text
            x="574"
            y="351"
            fill="#FFFFFF"
            fontFamily="'Silkscreen', monospace"
            fontSize="8.5"
          >
            DREAMOS · {githubUser ? `@${githubUser.login}` : 'DESKTOP'}
          </text>

          {githubUser ? (
            <g>
              {/* Real Connected GitHub Metrics */}
              <rect x="564" y="368" width="100" height="36" fill="#2E2757" />
              <text x="574" y="381" fill="#FFD1E3" fontFamily="'JetBrains Mono', monospace" fontSize="7.5">
                REPOS
              </text>
              <text x="574" y="397" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="11">
                {githubUser.public_repos}
              </text>

              <rect x="674" y="368" width="100" height="36" fill="#2E2757" />
              <text x="684" y="381" fill="#A8D8FF" fontFamily="'JetBrains Mono', monospace" fontSize="7.5">
                FOLLOWERS
              </text>
              <text x="684" y="397" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="11">
                {githubUser.followers}
              </text>

              <rect x="784" y="368" width="92" height="36" fill="#2E2757" />
              <text x="794" y="381" fill="#CDBBFF" fontFamily="'JetBrains Mono', monospace" fontSize="7.5">
                VFS FILES
              </text>
              <text x="794" y="397" fill="#FFFFFF" fontFamily="'Silkscreen', monospace" fontSize="11">
                {fileList.length}
              </text>

              <rect x="564" y="414" width="312" height="80" fill="#29224D" />
              <text x="574" y="428" fill="#A8D8FF" fontFamily="'Silkscreen', monospace" fontSize="7.5">
                LATEST REAL REPOSITORIES
              </text>
              {githubRepos.slice(0, 3).map((r, i) => (
                <text
                  key={r.id}
                  x="574"
                  y={446 + i * 16}
                  fill="#FFF8F5"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize="8.5"
                >
                  ▸ {r.name.slice(0, 26)} ({r.language ?? '—'})
                </text>
              ))}
            </g>
          ) : (
            <g>
              <rect x="574" y="376" width="292" height="106" fill="#29224D" />
              <text
                x="720"
                y="412"
                textAnchor="middle"
                fill="#FF9FCB"
                fontFamily="'Silkscreen', monospace"
                fontSize="11"
              >
                DREAMOS DESKTOP READY
              </text>
              <text
                x="720"
                y="434"
                textAnchor="middle"
                fill="#D9EEFF"
                fontFamily="'Nunito', sans-serif"
                fontSize="10.5"
              >
                {fileList.length} VFS files · {notes.length} notes · GitHub not connected
              </text>
              <rect x="634" y="448" width="172" height="22" rx="6" fill="#FF6FAD" />
              <text
                x="720"
                y="463"
                textAnchor="middle"
                fill="#FFF8F5"
                fontFamily="'Silkscreen', monospace"
                fontSize="8.5"
              >
                CLICK TO USE PC
              </text>
            </g>
          )}

          <rect x="712" y="509" width="16" height="3" fill="#75BDF5" />

          {showHotspots && (
            <circle
              cx="720"
              cy="420"
              r="26"
              fill="none"
              stroke="#75BDF5"
              strokeWidth="3"
              strokeDasharray="6 4"
              className="animate-hotspot-ring"
            />
          )}
        </g>
      </g>

      {/* ==================== MONITOR 3 (RIGHT) — REAL LIVE PREVIEW & BROWSER ==================== */}
      {showRightMonitor && (
        <g>
          <rect x="1050" y="514" width="24" height="44" fill={isNight ? '#5B4C8F' : '#D5C7F7'} />
          <rect x="1018" y="552" width="88" height="10" fill={isNight ? '#6E5DAB' : '#FFFFFF'} />
          <rect x="1018" y="558" width="88" height="4" fill="#C8B6FF" />

          <g
            className="interactive-hotspot animate-monitor-glow"
            role="button"
            tabIndex={0}
            aria-label="Open Pastel Browser and Live Preview"
            onClick={onOpenProjects}
            onMouseEnter={() =>
              onHover({
                title: 'Monitor 3 · Browser & Live Preview',
                hint: lastPreviewFileName
                  ? `Last previewed: ${lastPreviewFileName} — Click to open Browser`
                  : 'Click to open Browser or run HTML/CSS/JS preview',
                accent: 'lavender',
              })
            }
            onMouseLeave={() => onHover(null)}
          >
            <rect x="926" y="346" width="272" height="172" fill={isNight ? '#57488C' : '#FFFFFF'} />
            <rect x="930" y="350" width="264" height="164" fill="#C8B6FF" />
            <rect x="936" y="356" width="252" height="148" fill="#F7EFFF" />

            <rect x="936" y="356" width="252" height="18" fill="#FFFFFF" />
            <rect x="944" y="362" width="6" height="6" fill="#FF8FB8" />
            <rect x="954" y="362" width="6" height="6" fill="#FFD1E3" />
            <rect x="964" y="362" width="6" height="6" fill="#75BDF5" />
            <rect x="978" y="360" width="196" height="10" fill="#F1E8FF" />
            <text
              x="984"
              y="368"
              fill="#394568"
              fontFamily="'JetBrains Mono', monospace"
              fontSize="7"
            >
              {lastPreviewFileName ? `vfs://${lastPreviewFileName}` : 'DreamOS Browser'}
            </text>

            <rect x="952" y="392" width="220" height="92" fill="#FFFFFF" stroke="#D9EEFF" strokeWidth="2" />
            <text
              x="1062"
              y="428"
              textAnchor="middle"
              fill="#303B60"
              fontFamily="'Silkscreen', monospace"
              fontSize="9"
            >
              {lastPreviewFileName ? lastPreviewFileName.slice(0, 18) : 'NO PREVIEW YET'}
            </text>
            <text
              x="1062"
              y="448"
              textAnchor="middle"
              fill="#FF6FAD"
              fontFamily="'Nunito', sans-serif"
              fontSize="9.5"
              fontWeight="700"
            >
              {lastPreviewFileName
                ? 'Active HTML/JS Preview'
                : 'Open Browser or Code Editor'}
            </text>
            <text
              x="1062"
              y="468"
              textAnchor="middle"
              fill="#6E78A3"
              fontFamily="'JetBrains Mono', monospace"
              fontSize="8"
            >
              {notes.length} notes · {fileList.length} files
            </text>

            <rect x="1056" y="509" width="12" height="3" fill="#C8B6FF" />

            {showHotspots && (
              <circle
                cx="1062"
                cy="430"
                r="24"
                fill="none"
                stroke="#C8B6FF"
                strokeWidth="3"
                strokeDasharray="6 4"
                className="animate-hotspot-ring"
              />
            )}
          </g>
        </g>
      )}
    </g>
  );
};
