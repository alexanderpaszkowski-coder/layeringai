#!/usr/bin/env python3
"""
Generates LayeringAI.xcodeproj/project.pbxproj.

Hand-writing a pbxproj is error prone, so this script builds it
deterministically from a simple file list instead. Re-run after adding or
removing source files under LayeringAI/{App,Models,Components,Views,Resources}.

Run with: python3 generate_xcodeproj.py
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP_DIR = ROOT / "LayeringAI"
PROJECT_DIR = ROOT / "LayeringAI.xcodeproj"

BUNDLE_ID = "com.layeringai.app"
DEPLOYMENT_TARGET = "17.0"

# (group name, relative folder, [file names])
GROUPS = [
    ("App", "App", ["LayeringAIApp.swift"]),
    ("Models", "Models", ["OwnedFragrance.swift"]),
    ("Components", "Components", [
        "Theme.swift",
        "RoundedCard.swift",
        "PillBadge.swift",
        "CompatibilityBar.swift",
    ]),
    ("Views", "Views", [
        "RootTabView.swift",
        "OnboardingView.swift",
        "HomeView.swift",
        "CollectionView.swift",
        "AddFragranceView.swift",
        "CameraPreviewView.swift",
        "CameraService.swift",
        "ScanView.swift",
        "ScanResultView.swift",
        "FragranceDetailView.swift",
        "DiscoverView.swift",
        "SettingsView.swift",
    ]),
]

RESOURCES_ASSET_CATALOG = "Assets.xcassets"
RESOURCES_INFO_PLIST = "Info.plist"


class IdGenerator:
    def __init__(self):
        self._next = 1

    def new(self) -> str:
        value = f"{self._next:024X}"
        self._next += 1
        return value


ids = IdGenerator()


def main():
    project_id = ids.new()
    main_group_id = ids.new()
    products_group_id = ids.new()
    app_root_group_id = ids.new()
    resources_group_id = ids.new()

    group_ids = {}
    file_refs = []  # (group_key, file_ref_id, filename)
    for group_name, _, files in GROUPS:
        group_ids[group_name] = ids.new()
        for filename in files:
            file_refs.append((group_name, ids.new(), filename))

    build_files = [(g, fid, fn, ids.new()) for (g, fid, fn) in file_refs]

    assets_file_ref_id = ids.new()
    assets_build_file_id = ids.new()
    infoplist_file_ref_id = ids.new()

    app_product_file_ref_id = ids.new()

    target_id = ids.new()

    sources_phase_id = ids.new()
    resources_phase_id = ids.new()
    frameworks_phase_id = ids.new()

    project_config_list_id = ids.new()
    project_debug_config_id = ids.new()
    project_release_config_id = ids.new()

    target_config_list_id = ids.new()
    target_debug_config_id = ids.new()
    target_release_config_id = ids.new()

    package_ref_id = ids.new()
    package_product_dep_id = ids.new()
    package_build_file_id = ids.new()

    lines = []

    def add(line=""):
        lines.append(line)

    add("// !$*UTF8*$!")
    add("{")
    add("\tarchiveVersion = 1;")
    add("\tclasses = {")
    add("\t};")
    add("\tobjectVersion = 56;")
    add("\tobjects = {")
    add("")

    # PBXBuildFile
    add("/* Begin PBXBuildFile section */")
    for group_name, file_ref_id, filename, build_file_id in build_files:
        add(
            f"\t\t{build_file_id} /* {filename} in Sources */ = "
            f"{{isa = PBXBuildFile; fileRef = {file_ref_id} /* {filename} */; }};"
        )
    add(
        f"\t\t{assets_build_file_id} /* {RESOURCES_ASSET_CATALOG} in Resources */ = "
        f"{{isa = PBXBuildFile; fileRef = {assets_file_ref_id} /* {RESOURCES_ASSET_CATALOG} */; }};"
    )
    add(
        f"\t\t{package_build_file_id} /* LayeringCore in Frameworks */ = "
        f"{{isa = PBXBuildFile; productRef = {package_product_dep_id} /* LayeringCore */; }};"
    )
    add("/* End PBXBuildFile section */")
    add("")

    # PBXFileReference
    add("/* Begin PBXFileReference section */")
    for group_name, file_ref_id, filename in file_refs:
        add(
            f"\t\t{file_ref_id} /* {filename} */ = "
            f"{{isa = PBXFileReference; lastKnownFileType = sourcecode.swift; "
            f"path = {filename}; sourceTree = \"<group>\"; }};"
        )
    add(
        f"\t\t{assets_file_ref_id} /* {RESOURCES_ASSET_CATALOG} */ = "
        f"{{isa = PBXFileReference; lastKnownFileType = folder.assetcatalog; "
        f"path = {RESOURCES_ASSET_CATALOG}; sourceTree = \"<group>\"; }};"
    )
    add(
        f"\t\t{infoplist_file_ref_id} /* {RESOURCES_INFO_PLIST} */ = "
        f"{{isa = PBXFileReference; lastKnownFileType = text.plist.xml; "
        f"path = {RESOURCES_INFO_PLIST}; sourceTree = \"<group>\"; }};"
    )
    add(
        f"\t\t{app_product_file_ref_id} /* LayeringAI.app */ = "
        f"{{isa = PBXFileReference; explicitFileType = wrapper.application; "
        f"includeInIndex = 0; path = LayeringAI.app; sourceTree = BUILT_PRODUCTS_DIR; }};"
    )
    add("/* End PBXFileReference section */")
    add("")

    # PBXFrameworksBuildPhase
    add("/* Begin PBXFrameworksBuildPhase section */")
    add(f"\t\t{frameworks_phase_id} /* Frameworks */ = {{")
    add("\t\t\tisa = PBXFrameworksBuildPhase;")
    add("\t\t\tbuildActionMask = 2147483647;")
    add("\t\t\tfiles = (")
    add(f"\t\t\t\t{package_build_file_id} /* LayeringCore in Frameworks */,")
    add("\t\t\t);")
    add("\t\t\trunOnlyForDeploymentPostprocessing = 0;")
    add("\t\t};")
    add("/* End PBXFrameworksBuildPhase section */")
    add("")

    # PBXGroup
    add("/* Begin PBXGroup section */")
    add(f"\t\t{main_group_id} = {{")
    add("\t\t\tisa = PBXGroup;")
    add("\t\t\tchildren = (")
    add(f"\t\t\t\t{app_root_group_id} /* LayeringAI */,")
    add(f"\t\t\t\t{products_group_id} /* Products */,")
    add("\t\t\t);")
    add("\t\t\tsourceTree = \"<group>\";")
    add("\t\t};")

    add(f"\t\t{app_root_group_id} /* LayeringAI */ = {{")
    add("\t\t\tisa = PBXGroup;")
    add("\t\t\tchildren = (")
    for group_name, _, _ in GROUPS:
        add(f"\t\t\t\t{group_ids[group_name]} /* {group_name} */,")
    add(f"\t\t\t\t{resources_group_id} /* Resources */,")
    add("\t\t\t);")
    add("\t\t\tpath = LayeringAI;")
    add("\t\t\tsourceTree = \"<group>\";")
    add("\t\t};")

    for group_name, folder, _ in GROUPS:
        add(f"\t\t{group_ids[group_name]} /* {group_name} */ = {{")
        add("\t\t\tisa = PBXGroup;")
        add("\t\t\tchildren = (")
        for g, file_ref_id, filename in file_refs:
            if g == group_name:
                add(f"\t\t\t\t{file_ref_id} /* {filename} */,")
        add("\t\t\t);")
        add(f"\t\t\tpath = {folder};")
        add("\t\t\tsourceTree = \"<group>\";")
        add("\t\t};")

    add(f"\t\t{resources_group_id} /* Resources */ = {{")
    add("\t\t\tisa = PBXGroup;")
    add("\t\t\tchildren = (")
    add(f"\t\t\t\t{assets_file_ref_id} /* {RESOURCES_ASSET_CATALOG} */,")
    add(f"\t\t\t\t{infoplist_file_ref_id} /* {RESOURCES_INFO_PLIST} */,")
    add("\t\t\t);")
    add("\t\t\tpath = Resources;")
    add("\t\t\tsourceTree = \"<group>\";")
    add("\t\t};")

    add(f"\t\t{products_group_id} /* Products */ = {{")
    add("\t\t\tisa = PBXGroup;")
    add("\t\t\tchildren = (")
    add(f"\t\t\t\t{app_product_file_ref_id} /* LayeringAI.app */,")
    add("\t\t\t);")
    add("\t\t\tname = Products;")
    add("\t\t\tsourceTree = \"<group>\";")
    add("\t\t};")
    add("/* End PBXGroup section */")
    add("")

    # PBXNativeTarget
    add("/* Begin PBXNativeTarget section */")
    add(f"\t\t{target_id} /* LayeringAI */ = {{")
    add("\t\t\tisa = PBXNativeTarget;")
    add(f"\t\t\tbuildConfigurationList = {target_config_list_id} /* Build configuration list for PBXNativeTarget \"LayeringAI\" */;")
    add("\t\t\tbuildPhases = (")
    add(f"\t\t\t\t{sources_phase_id} /* Sources */,")
    add(f"\t\t\t\t{frameworks_phase_id} /* Frameworks */,")
    add(f"\t\t\t\t{resources_phase_id} /* Resources */,")
    add("\t\t\t);")
    add("\t\t\tbuildRules = (")
    add("\t\t\t);")
    add("\t\t\tdependencies = (")
    add("\t\t\t);")
    add("\t\t\tname = LayeringAI;")
    add("\t\t\tpackageProductDependencies = (")
    add(f"\t\t\t\t{package_product_dep_id} /* LayeringCore */,")
    add("\t\t\t);")
    add("\t\t\tproductName = LayeringAI;")
    add(f"\t\t\tproductReference = {app_product_file_ref_id} /* LayeringAI.app */;")
    add("\t\t\tproductType = \"com.apple.product-type.application\";")
    add("\t\t};")
    add("/* End PBXNativeTarget section */")
    add("")

    # PBXProject
    add("/* Begin PBXProject section */")
    add(f"\t\t{project_id} /* Project object */ = {{")
    add("\t\t\tisa = PBXProject;")
    add("\t\t\tattributes = {")
    add("\t\t\t\tBuildIndependentTargetsInParallel = 1;")
    add("\t\t\t\tLastSwiftUpdateCheck = 1620;")
    add("\t\t\t\tLastUpgradeCheck = 1620;")
    add("\t\t\t};")
    add(f"\t\t\tbuildConfigurationList = {project_config_list_id} /* Build configuration list for PBXProject \"LayeringAI\" */;")
    add("\t\t\tcompatibilityVersion = \"Xcode 14.0\";")
    add("\t\t\tdevelopmentRegion = en;")
    add("\t\t\thasScannedForEncodings = 0;")
    add("\t\t\tknownRegions = (")
    add("\t\t\t\ten,")
    add("\t\t\t\tBase,")
    add("\t\t\t);")
    add(f"\t\t\tmainGroup = {main_group_id};")
    add("\t\t\tpackageReferences = (")
    add(f"\t\t\t\t{package_ref_id} /* XCLocalSwiftPackageReference \"Core\" */,")
    add("\t\t\t);")
    add(f"\t\t\tproductRefGroup = {products_group_id} /* Products */;")
    add("\t\t\tprojectDirPath = \"\";")
    add("\t\t\tprojectRoot = \"\";")
    add("\t\t\ttargets = (")
    add(f"\t\t\t\t{target_id} /* LayeringAI */,")
    add("\t\t\t);")
    add("\t\t};")
    add("/* End PBXProject section */")
    add("")

    # PBXResourcesBuildPhase
    add("/* Begin PBXResourcesBuildPhase section */")
    add(f"\t\t{resources_phase_id} /* Resources */ = {{")
    add("\t\t\tisa = PBXResourcesBuildPhase;")
    add("\t\t\tbuildActionMask = 2147483647;")
    add("\t\t\tfiles = (")
    add(f"\t\t\t\t{assets_build_file_id} /* {RESOURCES_ASSET_CATALOG} in Resources */,")
    add("\t\t\t);")
    add("\t\t\trunOnlyForDeploymentPostprocessing = 0;")
    add("\t\t};")
    add("/* End PBXResourcesBuildPhase section */")
    add("")

    # PBXSourcesBuildPhase
    add("/* Begin PBXSourcesBuildPhase section */")
    add(f"\t\t{sources_phase_id} /* Sources */ = {{")
    add("\t\t\tisa = PBXSourcesBuildPhase;")
    add("\t\t\tbuildActionMask = 2147483647;")
    add("\t\t\tfiles = (")
    for group_name, file_ref_id, filename, build_file_id in build_files:
        add(f"\t\t\t\t{build_file_id} /* {filename} in Sources */,")
    add("\t\t\t);")
    add("\t\t\trunOnlyForDeploymentPostprocessing = 0;")
    add("\t\t};")
    add("/* End PBXSourcesBuildPhase section */")
    add("")

    # XCBuildConfiguration (project level)
    common_project_settings = """\t\t\t\tALWAYS_SEARCH_USER_PATHS = NO;
\t\t\t\tASSETCATALOG_COMPILER_GENERATE_SWIFT_ASSET_SYMBOL_EXTENSIONS = YES;
\t\t\t\tCLANG_ANALYZER_NONNULL = YES;
\t\t\t\tCLANG_ANALYZER_NUMBER_OBJECT_CONVERSION = YES_AGGRESSIVE;
\t\t\t\tCLANG_CXX_LANGUAGE_STANDARD = "gnu++20";
\t\t\t\tCLANG_ENABLE_MODULES = YES;
\t\t\t\tCLANG_ENABLE_OBJC_ARC = YES;
\t\t\t\tCLANG_ENABLE_OBJC_WEAK = YES;
\t\t\t\tCLANG_WARN_BLOCK_CAPTURE_AUTORELEASING = YES;
\t\t\t\tCLANG_WARN_BOOL_CONVERSION = YES;
\t\t\t\tCLANG_WARN_COMMA = YES;
\t\t\t\tCLANG_WARN_CONSTANT_CONVERSION = YES;
\t\t\t\tCLANG_WARN_DEPRECATED_OBJC_IMPLEMENTATIONS = YES;
\t\t\t\tCLANG_WARN_DIRECT_OBJC_ISA_USAGE = YES_ERROR;
\t\t\t\tCLANG_WARN_DOCUMENTATION_COMMENTS = YES;
\t\t\t\tCLANG_WARN_EMPTY_BODY = YES;
\t\t\t\tCLANG_WARN_ENUM_CONVERSION = YES;
\t\t\t\tCLANG_WARN_INFINITE_RECURSION = YES;
\t\t\t\tCLANG_WARN_INT_CONVERSION = YES;
\t\t\t\tCLANG_WARN_NON_LITERAL_NULL_CONVERSION = YES;
\t\t\t\tCLANG_WARN_OBJC_IMPLICIT_RETAIN_SELF = YES;
\t\t\t\tCLANG_WARN_OBJC_LITERAL_CONVERSION = YES;
\t\t\t\tCLANG_WARN_OBJC_ROOT_CLASS = YES_ERROR;
\t\t\t\tCLANG_WARN_QUOTED_INCLUDE_IN_FRAMEWORK_HEADER = YES;
\t\t\t\tCLANG_WARN_RANGE_LOOP_ANALYSIS = YES;
\t\t\t\tCLANG_WARN_STRICT_PROTOTYPES = YES;
\t\t\t\tCLANG_WARN_SUSPICIOUS_MOVE = YES;
\t\t\t\tCLANG_WARN_UNGUARDED_AVAILABILITY = YES_AGGRESSIVE;
\t\t\t\tCLANG_WARN_UNREACHABLE_CODE = YES;
\t\t\t\tCLANG_WARN__DUPLICATE_METHOD_MATCH = YES;
\t\t\t\tCOPY_PHASE_STRIP = NO;
\t\t\t\tDEBUG_INFORMATION_FORMAT = "dwarf-with-dsym";
\t\t\t\tENABLE_NS_ASSERTIONS = NO;
\t\t\t\tENABLE_STRICT_OBJC_MSGSEND = YES;
\t\t\t\tGCC_C_LANGUAGE_STANDARD = gnu17;
\t\t\t\tGCC_NO_COMMON_BLOCKS = YES;
\t\t\t\tGCC_WARN_64_TO_32_BIT_CONVERSION = YES;
\t\t\t\tGCC_WARN_ABOUT_RETURN_TYPE = YES_ERROR;
\t\t\t\tGCC_WARN_UNDECLARED_SELECTOR = YES;
\t\t\t\tGCC_WARN_UNINITIALIZED_AUTOS = YES_AGGRESSIVE;
\t\t\t\tGCC_WARN_UNUSED_FUNCTION = YES;
\t\t\t\tGCC_WARN_UNUSED_VARIABLE = YES;
\t\t\t\tIPHONEOS_DEPLOYMENT_TARGET = %(deployment_target)s;
\t\t\t\tMTL_ENABLE_DEBUG_INFO = NO;
\t\t\t\tMTL_FAST_MATH = YES;
\t\t\t\tSDKROOT = iphoneos;
\t\t\t\tSWIFT_COMPILATION_MODE = wholemodule;
\t\t\t\tSWIFT_VERSION = 5.0;
\t\t\t\tVALIDATE_PRODUCT = YES;""" % {"deployment_target": DEPLOYMENT_TARGET}

    add("/* Begin XCBuildConfiguration section */")
    add(f"\t\t{project_debug_config_id} /* Debug */ = {{")
    add("\t\t\tisa = XCBuildConfiguration;")
    add("\t\t\tbuildSettings = {")
    add("\t\t\t\tDEBUG_INFORMATION_FORMAT = dwarf;")
    add("\t\t\t\tENABLE_TESTABILITY = YES;")
    add("\t\t\t\tGCC_DYNAMIC_NO_PIC = NO;")
    add("\t\t\t\tGCC_OPTIMIZATION_LEVEL = 0;")
    add("\t\t\t\tGCC_PREPROCESSOR_DEFINITIONS = (")
    add("\t\t\t\t\t\"DEBUG=1\",")
    add("\t\t\t\t\t\"$(inherited)\",")
    add("\t\t\t\t);")
    add("\t\t\t\tONLY_ACTIVE_ARCH = YES;")
    add("\t\t\t\tSWIFT_ACTIVE_COMPILATION_CONDITIONS = DEBUG;")
    add("\t\t\t\tSWIFT_OPTIMIZATION_LEVEL = \"-Onone\";")
    add(common_project_settings)
    add("\t\t\t};")
    add("\t\t\tname = Debug;")
    add("\t\t};")
    add(f"\t\t{project_release_config_id} /* Release */ = {{")
    add("\t\t\tisa = XCBuildConfiguration;")
    add("\t\t\tbuildSettings = {")
    add(common_project_settings)
    add("\t\t\t};")
    add("\t\t\tname = Release;")
    add("\t\t};")

    target_common_settings = """\t\t\t\tASSETCATALOG_COMPILER_APPICON_NAME = AppIcon;
\t\t\t\tASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME = AccentColor;
\t\t\t\tCODE_SIGN_STYLE = Automatic;
\t\t\t\tCURRENT_PROJECT_VERSION = 1;
\t\t\t\tGENERATE_INFOPLIST_FILE = NO;
\t\t\t\tINFOPLIST_FILE = LayeringAI/Resources/Info.plist;
\t\t\t\tINFOPLIST_KEY_UIApplicationSupportsIndirectInputEvents = YES;
\t\t\t\tLD_RUNPATH_SEARCH_PATHS = (
\t\t\t\t\t"$(inherited)",
\t\t\t\t\t"@executable_path/Frameworks",
\t\t\t\t);
\t\t\t\tMARKETING_VERSION = 1.0;
\t\t\t\tPRODUCT_BUNDLE_IDENTIFIER = %(bundle_id)s;
\t\t\t\tPRODUCT_NAME = "$(TARGET_NAME)";
\t\t\t\tSWIFT_EMIT_LOC_STRINGS = YES;
\t\t\t\tTARGETED_DEVICE_FAMILY = "1,2";""" % {"bundle_id": BUNDLE_ID}

    add(f"\t\t{target_debug_config_id} /* Debug */ = {{")
    add("\t\t\tisa = XCBuildConfiguration;")
    add("\t\t\tbuildSettings = {")
    add(target_common_settings)
    add("\t\t\t};")
    add("\t\t\tname = Debug;")
    add("\t\t};")
    add(f"\t\t{target_release_config_id} /* Release */ = {{")
    add("\t\t\tisa = XCBuildConfiguration;")
    add("\t\t\tbuildSettings = {")
    add(target_common_settings)
    add("\t\t\t};")
    add("\t\t\tname = Release;")
    add("\t\t};")
    add("/* End XCBuildConfiguration section */")
    add("")

    # XCConfigurationList
    add("/* Begin XCConfigurationList section */")
    add(f"\t\t{project_config_list_id} /* Build configuration list for PBXProject \"LayeringAI\" */ = {{")
    add("\t\t\tisa = XCConfigurationList;")
    add("\t\t\tbuildConfigurations = (")
    add(f"\t\t\t\t{project_debug_config_id} /* Debug */,")
    add(f"\t\t\t\t{project_release_config_id} /* Release */,")
    add("\t\t\t);")
    add("\t\t\tdefaultConfigurationIsVisible = 0;")
    add("\t\t\tdefaultConfigurationName = Release;")
    add("\t\t};")
    add(f"\t\t{target_config_list_id} /* Build configuration list for PBXNativeTarget \"LayeringAI\" */ = {{")
    add("\t\t\tisa = XCConfigurationList;")
    add("\t\t\tbuildConfigurations = (")
    add(f"\t\t\t\t{target_debug_config_id} /* Debug */,")
    add(f"\t\t\t\t{target_release_config_id} /* Release */,")
    add("\t\t\t);")
    add("\t\t\tdefaultConfigurationIsVisible = 0;")
    add("\t\t\tdefaultConfigurationName = Release;")
    add("\t\t};")
    add("/* End XCConfigurationList section */")
    add("")

    # XCLocalSwiftPackageReference
    add("/* Begin XCLocalSwiftPackageReference section */")
    add(f"\t\t{package_ref_id} /* XCLocalSwiftPackageReference \"Core\" */ = {{")
    add("\t\t\tisa = XCLocalSwiftPackageReference;")
    add("\t\t\trelativePath = Core;")
    add("\t\t};")
    add("/* End XCLocalSwiftPackageReference section */")
    add("")

    # XCSwiftPackageProductDependency
    add("/* Begin XCSwiftPackageProductDependency section */")
    add(f"\t\t{package_product_dep_id} /* LayeringCore */ = {{")
    add("\t\t\tisa = XCSwiftPackageProductDependency;")
    add("\t\t\tproductName = LayeringCore;")
    add("\t\t};")
    add("/* End XCSwiftPackageProductDependency section */")
    add("")

    add(f"\t}};")
    add(f"\trootObject = {project_id} /* Project object */;")
    add("}")
    add("")

    content = "\n".join(lines)
    project_file = PROJECT_DIR / "project.pbxproj"
    project_file.write_text(content, encoding="utf-8")
    print(f"Wrote {project_file}")


if __name__ == "__main__":
    main()
