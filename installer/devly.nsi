; Devly-Setup.exe : one file, installs Devly for the current user (no administrator rights).
; makensis -DVERSION=1.3.2 -DAPP=<folder with Devly.exe> -DOUT=<Devly-Setup.exe> installer/devly.nsi
Unicode true
Target amd64-unicode
SetCompressor /SOLID lzma
SetCompressorDictSize 96
ManifestDPIAware true
RequestExecutionLevel user
!include MUI2.nsh
!include LogicLib.nsh
!include WinVer.nsh
!include x64.nsh
!include FileFunc.nsh
!include Win\COM.nsh
!include Win\Propkey.nsh
!define DIR "$LOCALAPPDATA\Programs\Devly"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Devly"
!define BRAND "..\branding"
Name "Devly"
BrandingText "BOX² Studio"
OutFile "${OUT}"
InstallDir "${DIR}"
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "Devly"
VIAddVersionKey "CompanyName" "BOX² Studio"
VIAddVersionKey "FileDescription" "Devly Setup"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "BOX² Studio"
!define MUI_ICON "${BRAND}\devly.ico"
!define MUI_UNICON "${BRAND}\devly.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "${BRAND}\inno-big-100.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "${BRAND}\inno-big-100.bmp"
!define MUI_WELCOMEPAGE_TITLE "$(T_TITLE)"
!define MUI_WELCOMEPAGE_TEXT "$(T_TEXT)"
!define MUI_PAGE_CUSTOMFUNCTION_SHOW InstallButton
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "$(T_DONE)"
!define MUI_FINISHPAGE_TEXT "$(T_DONETEXT)"
!define MUI_FINISHPAGE_RUN "${DIR}\Devly.exe"
!define MUI_FINISHPAGE_RUN_TEXT "$(T_RUN)"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "French"
LangString T_TITLE 1033 "Install Devly"
LangString T_TITLE 1036 "Installer Devly"
LangString T_TEXT 1033 "The code editor that teaches you to code.$\r$\n$\r$\nEverything Devly needs is in this installer. It takes about 750 MB, for your account only, and does not need administrator rights.$\r$\n$\r$\nIf Devly is already installed, it is updated. Your settings and your projects stay."
LangString T_TEXT 1036 "L'éditeur de code qui t'apprend à coder.$\r$\n$\r$\nTout ce qu'il faut à Devly est dans cet installateur. Il prend environ 750 Mo, pour ton compte uniquement, sans droits administrateur.$\r$\n$\r$\nSi Devly est déjà installé, il est mis à jour. Tes réglages et tes projets restent."
LangString T_DONE 1033 "Devly is ready"
LangString T_DONE 1036 "Devly est prêt"
LangString T_DONETEXT 1033 "You will find it on the desktop and in the Start menu."
LangString T_DONETEXT 1036 "Tu le trouveras sur le Bureau et dans le menu Démarrer."
LangString T_RUN 1033 "Open Devly"
LangString T_RUN 1036 "Ouvrir Devly"
LangString T_BUTTON 1033 "&Install"
LangString T_BUTTON 1036 "&Installer"
LangString T_OPEN 1033 "Devly is open. Close it, then click Retry."
LangString T_OPEN 1036 "Devly est ouvert. Ferme-le, puis clique sur Réessayer."
LangString T_OLD 1033 "Devly needs Windows 10 or 11, 64-bit."
LangString T_OLD 1036 "Devly a besoin de Windows 10 ou 11, 64 bits."
LangString T_WITH 1033 "Open with Devly"
LangString T_WITH 1036 "Ouvrir avec Devly"

Function InstallButton
	GetDlgItem $0 $HWNDPARENT 1
	SendMessage $0 ${WM_SETTEXT} 0 "STR:$(T_BUTTON)"
FunctionEnd

; A running Devly.exe cannot be opened for writing: that is how we know.
!macro WaitClosed
	${If} ${FileExists} "${DIR}\Devly.exe"
		${Do}
			ClearErrors
			FileOpen $0 "${DIR}\Devly.exe" a
			${IfNot} ${Errors}
				FileClose $0
				${ExitDo}
			${EndIf}
			${If} ${Silent}
				SetErrorLevel 3
				Quit
			${EndIf}
			MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "$(T_OPEN)" IDRETRY +2
			Quit
		${Loop}
	${EndIf}
!macroend

; The shortcut carries Devly's own id, so the pinned icon and the window are one in the taskbar.
!macro Shortcut path
	CreateShortcut "${path}" "${DIR}\Devly.exe" "" "${DIR}\Devly.exe" 0
	!insertmacro ComHlpr_CreateInProcInstance ${CLSID_ShellLink} ${IID_IShellLink} r0 ""
	${If} $0 P<> 0
		${IUnknown::QueryInterface} $0 '("${IID_IPersistFile}",.r1)'
		${If} $1 P<> 0
			${IPersistFile::Load} $1 '("${path}", ${STGM_READWRITE})'
			${IUnknown::QueryInterface} $0 '("${IID_IPropertyStore}",.r2)'
			${If} $2 P<> 0
				System::Call 'Oleaut32::SysAllocString(w "BOX2Studio.Devly")p.r3'
				System::Call '*${SYSSTRUCT_PROPERTYKEY}(${PKEY_AppUserModel_ID})p.r4'
				System::Call '*${SYSSTRUCT_PROPVARIANT}(${VT_LPWSTR},,p r3)p.r5'
				${IPropertyStore::SetValue} $2 '($4,$5)'
				System::Call 'Oleaut32::SysFreeString(p r3)'
				System::Free $4
				System::Free $5
				${IPropertyStore::Commit} $2 ""
				${IUnknown::Release} $2 ""
				${IPersistFile::Save} $1 '("${path}",1)'
			${EndIf}
			${IUnknown::Release} $1 ""
		${EndIf}
		${IUnknown::Release} $0 ""
	${EndIf}
!macroend

Function .onInit
	StrCpy $INSTDIR "${DIR}" ; always here, so that uninstalling can never touch another folder
	${IfNot} ${RunningX64}
	${OrIfNot} ${AtLeastWin10}
		MessageBox MB_ICONSTOP "$(T_OLD)" /SD IDOK
		Quit
	${EndIf}
	!insertmacro WaitClosed
FunctionEnd

Section "Devly"
	SectionIn RO
	SetShellVarContext current
	!insertmacro WaitClosed
	RMDir /r "${DIR}\resources" ; no leftovers from an older version
	RMDir /r "${DIR}\locales"
	RMDir /r "${DIR}\bin"
	ClearErrors
	SetOutPath "${DIR}"
	File /r "${APP}\*.*"
	WriteUninstaller "${DIR}\Uninstall Devly.exe"
	!insertmacro Shortcut "$SMPROGRAMS\Devly.lnk"
	!insertmacro Shortcut "$DESKTOP\Devly.lnk"
	WriteRegStr HKCU "Software\Classes\*\shell\Devly" "" "$(T_WITH)"
	WriteRegStr HKCU "Software\Classes\*\shell\Devly" "Icon" "${DIR}\Devly.exe"
	WriteRegStr HKCU "Software\Classes\*\shell\Devly\command" "" '"${DIR}\Devly.exe" "%1"'
	WriteRegStr HKCU "Software\Classes\Directory\shell\Devly" "" "$(T_WITH)"
	WriteRegStr HKCU "Software\Classes\Directory\shell\Devly" "Icon" "${DIR}\Devly.exe"
	WriteRegStr HKCU "Software\Classes\Directory\shell\Devly\command" "" '"${DIR}\Devly.exe" "%V"'
	WriteRegStr HKCU "${UNKEY}" "DisplayName" "Devly"
	WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VERSION}"
	WriteRegStr HKCU "${UNKEY}" "Publisher" "BOX² Studio"
	WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "${DIR}\Devly.exe"
	WriteRegStr HKCU "${UNKEY}" "InstallLocation" "${DIR}"
	WriteRegStr HKCU "${UNKEY}" "URLInfoAbout" "https://box2studio.discordhub.app"
	WriteRegStr HKCU "${UNKEY}" "UninstallString" '"${DIR}\Uninstall Devly.exe"'
	WriteRegStr HKCU "${UNKEY}" "QuietUninstallString" '"${DIR}\Uninstall Devly.exe" /S'
	WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
	WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
	SectionGetSize 0 $0
	WriteRegDWORD HKCU "${UNKEY}" "EstimatedSize" $0
SectionEnd

Function un.onInit
	!insertmacro WaitClosed
FunctionEnd

Section "Uninstall"
	SetShellVarContext current
	Delete "$SMPROGRAMS\Devly.lnk"
	Delete "$DESKTOP\Devly.lnk"
	DeleteRegKey HKCU "Software\Classes\*\shell\Devly"
	DeleteRegKey HKCU "Software\Classes\Directory\shell\Devly"
	DeleteRegKey HKCU "${UNKEY}"
	SetOutPath "$TEMP"
	RMDir /r "${DIR}" ; settings and projects live elsewhere and stay
SectionEnd
