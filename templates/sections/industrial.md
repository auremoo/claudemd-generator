---
id: industrial
name: Industrial & OT
category: architecture
order: 80
requires: []
compatibleWith: all
version: "1.0.0"
variables:
  - name: scadaPlatform
    type: enum
    enumValues: ["winccoa", "ignition", "aveva-system-platform", "factorytalk", "citect", "zenon", "custom", "none"]
    default: "none"
    description: "SCADA/HMI platform"
  - name: plcPlatform
    type: enum
    enumValues: ["siemens-s7", "schneider-unity", "rockwell-studio5000", "codesys", "beckhoff-twincat", "none"]
    default: "none"
    description: "PLC/controller platform"
  - name: protocol
    type: enum
    enumValues: ["opcua", "modbus", "profinet", "ethernetip", "bacnet", "mqtt", "s7comm", "custom"]
    default: "opcua"
    description: "Primary industrial communication protocol"
  - name: safetyLevel
    type: enum
    enumValues: ["sil1", "sil2", "sil3", "sil4", "none"]
    default: "none"
    description: "Functional safety integrity level (IEC 61508/61511)"
  - name: securityStandard
    type: enum
    enumValues: ["iec62443", "nist-csf", "nerc-cip", "none"]
    default: "none"
    description: "OT cybersecurity standard"
  - name: redundancy
    type: enum
    enumValues: ["active-standby", "active-active", "ring", "none"]
    default: "none"
    description: "System redundancy architecture"
  - name: historian
    type: boolean
    default: false
    description: "Enable historian/time-series data management guidelines"
  - name: alarmManagement
    type: boolean
    default: false
    description: "Enable ISA-18.2 alarm management guidelines"
  - name: edgeComputing
    type: boolean
    default: false
    description: "Enable edge computing and gateway guidelines"
  - name: mesIntegration
    type: boolean
    default: false
    description: "Enable MES/ISA-95 integration guidelines"
---

## Industrial Computing & OT

{{#if industrial}}
### SCADA/HMI Platform Guidelines

{{#if (eq industrial.scadaPlatform "winccoa")}}
**Platform: WinCC OA (Siemens/ETM)**

**Project Structure:**
- Organize the project directory following the standard WinCC OA layout:
  ```
  project/
    panels/       # GEDI panel files (.pnl)
    scripts/      # CTRL scripts
    libs/         # Shared CTRL libraries
    dpTypes/      # Data point type exports
    config/       # Config files (config, config.level, progs)
    colorDB/      # Color database definitions
    msg/          # Message catalogs (i18n)
    pictures/     # Image resources
    data/         # Parameterization and recipe data
  ```
- Keep panel files organized by functional area: `panels/overview/`, `panels/drives/`, `panels/alarms/`
- Shared CTRL libraries go in `libs/` with a clear naming convention: `libs/lib<Module>.ctl`
- Never place business logic directly in panel scripts — call functions from library files instead
- Use `config.level` to separate site-specific configuration from base project configuration

**CTRL Scripting Conventions:**
- Prefix all global functions with a module identifier to avoid naming collisions: `mod_functionName()`
- Use `main()` as the entry point for standalone scripts; use `initialize()` for panel scripts
- Always check return values from `dpGet()`, `dpSet()`, and `dpConnect()` — never assume success
- Use `dpConnect()` with named callbacks for reactive data point monitoring — avoid polling with `dpGet()` in loops
- Use `dpSet()` with multiple data point elements in a single call to ensure atomicity:
  ```
  dpSet("Motor01.command.start", TRUE,
        "Motor01.command.speed", 1500,
        "Motor01.command.direction", 1);
  ```
- Error handling pattern for all CTRL functions:
  ```
  int result = dpSet(dpName, value);
  if (result != 0) {
    DebugTN("ERROR", myManNum(), "dpSet failed for " + dpName + " error: " + getLastError());
    return -1;
  }
  ```
- Use `DebugTN()` with severity-tagged messages: `"INFO"`, `"WARNING"`, `"ERROR"`, `"DEBUG"`
- Never use `delay()` in event-driven scripts — use `dpConnect` callbacks or timer-based patterns
- Document all public functions with parameter descriptions and return values in comments
- Use typed variables explicitly — avoid implicit type coercion in critical calculations

**Data Point Structure:**
- Design DP types (data point types) to model real-world equipment hierarchically:
  ```
  Motor (DP Type)
    .status         (struct)
      .running        (bool)
      .fault          (bool)
      .currentAmps    (float)
      .speedRpm       (int)
    .command        (struct)
      .start          (bool)
      .stop           (bool)
      .speed          (int)
      .direction      (int)
    .config         (struct)
      .maxSpeed       (int)
      .rampUpTime     (float)
      .nominalCurrent (float)
    .alarm          (struct)
      .overCurrent    (bool)
      .overTemp       (bool)
      .vibration      (bool)
  ```
- Apply DP configs systematically:
  - `_alert_hdl`: Configure alert handling on all process alarm points with proper priority (1-5), alert class, and acknowledgment requirements
  - `_archive`: Enable archiving on trend-relevant values with appropriate smoothing and deadband settings
  - `_auth`: Set authorization levels (1-32) to restrict write access on command elements
  - `_address`: Map to peripheral addresses (driver connections) consistently using a documented addressing scheme
- Use DP naming conventions: `<Area>_<EquipType><Number>` (e.g., `CW_Pump01`, `BLR_Valve023`)
- Keep the DP type hierarchy shallow (max 3-4 levels) for maintainability
- Use DP aliases for user-facing displays to decouple display text from internal names

**Manager Architecture:**
- Document the manager configuration in `config/progs` with clear purpose annotations:
  ```
  # WCCOAdata  - Data manager (always manager #0)
  # WCCOAevent - Event manager (always manager #1)
  # WCCOAdb    - Database manager (always manager #2)
  # WCCOActrl  - CTRL managers for automation scripts
  # WCCOAui    - UI managers for operator panels
  # WCCOAvalarch - Value archive manager
  # WCCOAdist  - Distribution manager (multi-system)
  ```
- Assign explicit manager numbers to CTRL managers for consistent identification in logs
- Use redundant manager pairs for critical CTRL scripts (odd/even manager numbers)
- Limit the number of UI managers based on concurrent operator count and system resources
- Configure the value archive manager with appropriate buffer sizes for the expected data rate

**Panel Development (GEDI):**
- Use reference panels (`ref` objects) to create reusable components — never copy-paste panel elements
- Parameterize reference panels using `$` parameters: `$DP`, `$Title`, `$Unit`
- Organize panels by navigation level: Overview > Area > Detail > Faceplate
- Use consistent screen resolution and panel sizing across the project (1920x1080 standard)
- Apply the project's color database for all status indicators — never hardcode colors
- Implement a standard faceplate template for each equipment type with consistent layout:
  - Top: Equipment name and status indicator
  - Middle: Process values and trending
  - Bottom: Command buttons with confirmation dialogs
- Use `childPanelOnModule()` for modal popup panels; `RootPanelOn()` for navigation

**Performance:**
- Monitor the data point count and plan for licensing tier limits (1K, 5K, 25K, 100K, 500K, unlimited)
- Keep `dpConnect()` callback functions lightweight — offload heavy processing to separate CTRL managers
- Use the `_dp_fct` config for calculated data points instead of polling scripts
- Archive only the data points needed for trending and reporting — not every status bit
- Configure archive smoothing (deadband) appropriately to reduce storage without losing significant changes
- For systems above 50K data points, consider distribution across multiple WinCC OA systems with the dist manager
{{/if}}

{{#if (eq industrial.scadaPlatform "ignition")}}
**Platform: Ignition (Inductive Automation)**

**Gateway Architecture:**
- Structure the Ignition deployment around these core architectural decisions:
  - **Gateway**: Central server hosting modules, tag providers, database connections, and security
  - **Modules**: Install only the modules required — Perspective, Vision, Tag Historian, Alarm Notification, etc.
  - **Projects**: Organize projects by functional scope; use project inheritance for shared resources
  - **Redundancy**: Configure gateway redundancy (master/backup) for production systems with automatic failover
- Use the Gateway Network for multi-gateway architectures with remote tag providers and remote alarm notification
- Configure gateway backups on a scheduled basis (daily minimum) and store off-gateway

**Scripting Best Practices (Python/Jython):**
- Use Ignition's scripting scopes correctly:
  - **Gateway Event Scripts**: Run on the gateway, no client context — use for data processing, integrations, scheduled tasks
  - **Tag Event Scripts**: Execute on value change, quality change, or alarm events — keep them short and non-blocking
  - **Client/Session Event Scripts**: Run in the client/session scope — use for UI behavior and navigation
  - **Project Library Scripts**: Shared functions available across the project — the primary location for reusable business logic
  - **Gateway Timer Scripts**: Periodic execution on the gateway — use for polling, data synchronization, reporting triggers
- Place all reusable logic in the Project Script Library under a clear package structure:
  ```python
  # Project Library: myProject.equipment
  def getMotorStatus(tagPath):
      """Read and interpret motor status from tag path.
      Args:
          tagPath (str): Full tag path to the motor UDT instance
      Returns:
          dict: Motor status with keys 'running', 'fault', 'speed'
      """
      tags = [tagPath + "/Status/Running",
              tagPath + "/Status/Fault",
              tagPath + "/Status/Speed"]
      values = system.tag.readBlocking(tags)
      return {
          "running": values[0].value,
          "fault": values[1].value,
          "speed": values[2].value
      }
  ```
- Always use `system.tag.readBlocking()` and `system.tag.writeBlocking()` (Ignition 8.x) instead of deprecated `system.tag.read()` / `system.tag.write()`
- Use `system.util.getLogger()` for structured logging instead of `print()` statements
- Handle `QualifiedValue` quality checks — never assume tag reads return good quality:
  ```python
  qv = system.tag.readBlocking(["path/to/tag"])[0]
  if qv.quality.isGood():
      value = qv.value
  else:
      logger.warn("Bad quality on tag: %s, quality: %s" % (tagPath, str(qv.quality)))
  ```
- Never use `time.sleep()` in client scope scripts — use `system.util.invokeLater()` or `system.util.invokeAsynchronous()` for deferred and background work

**Tag Structure:**
- Design UDT (User Defined Types) definitions to mirror physical equipment:
  ```
  Motor_UDT/
    Parameters/
      MaxSpeed       (Int4, Engineering Units: RPM)
      RatedCurrent   (Float4, Engineering Units: A)
    Status/
      Running        (Boolean, read-only from PLC)
      Fault          (Boolean, alarmed)
      Speed          (Int4, scaled, historized)
      Current        (Float4, scaled, historized)
    Command/
      Start          (Boolean, write to PLC)
      Stop           (Boolean, write to PLC)
      SpeedSetpoint  (Int4, range validated)
  ```
- Use tag folders to create a hierarchical organization: `[TagProvider]Site/Area/Equipment/Signal`
- Configure tag groups to control scan rates: `Default` (1s), `Fast` (250ms), `Slow` (10s), `OnDemand` (driven by subscriptions)
- Apply engineering units, scaling, documentation, and alarm configuration at the UDT level — never at individual instances
- Use expression tags and derived tags for calculations rather than scripting where possible
- Use quality overlay and overrides for maintenance modes and commissioning

**Perspective Module:**
- Structure Perspective views by type:
  - `Views/Pages/` — Full-page views for navigation
  - `Views/Components/` — Reusable embedded views (equipment faceplates, status bars)
  - `Views/Popups/` — Modal and docked views for detail and command panels
  - `Views/Templates/` — Shared layout templates
- Use view parameters and input/output properties for data binding — never hardcode tag paths in views
- Prefer indirect tag bindings with parameterized paths: `{view.params.basePath}/Status/Running`
- Use Perspective component message handlers for view-to-view communication
- Apply role-based visibility on command elements using `system.security` checks
- Use Perspective sessions and page configuration for responsive multi-screen layouts
- Apply the project's style classes consistently — define colors, fonts, and sizes in theme JSON files

**Transaction Groups & Named Queries:**
- Use Transaction Groups for bidirectional data exchange between tags and databases
- Use Named Queries for all database operations from scripts — never build SQL strings with concatenation:
  ```python
  results = system.db.runNamedQuery("GetProductionData",
      {"lineId": lineId, "startTime": startTime, "endTime": endTime})
  ```
- Configure query caching on frequently-called Named Queries to reduce database load
- Use the Reporting Module for structured report generation with scheduled distribution
{{/if}}

{{#if (eq industrial.scadaPlatform "aveva-system-platform")}}
**Platform: AVEVA System Platform (Wonderware)**

**Galaxy Structure:**
- Organize the ArchestrA Galaxy with a clear template-instance hierarchy:
  - **Templates**: Define reusable equipment types with attributes, scripts, alarms, and history
  - **Instances**: Deploy templates to create runtime objects representing physical equipment
  - **Areas**: Group instances logically by plant area for navigation and security
  - **Derivation**: Use template derivation for equipment variants — never duplicate templates
- Follow the naming convention:
  - Templates: `$<Type>` prefix — `$Motor`, `$Valve`, `$PIDLoop`
  - Instances: `<Area>_<Type><Number>` — `CW_Motor01`, `BLR_Valve023`
  - Areas: Reflect the physical plant hierarchy — `Plant > Area > Unit`
- Use the Application Server (AppServer) for centralized object hosting and management
- Configure redundancy pairs for critical AppServer roles

**InTouch HMI:**
- Develop InTouch windows using WindowMaker with consistent standards:
  - Use managed InTouch applications deployed from the Galaxy — not standalone InTouch
  - Organize windows by navigation level: Plant Overview > Area > Detail > Faceplate
  - Use SmartSymbols and ArchestrA graphics for equipment representations
  - Apply global animation scripts for status coloring, not per-element scripts
- InTouch scripting guidelines:
  - Use Application Scripts for periodic background processing
  - Use Data Change Scripts for reactive logic triggered by tag value changes
  - Use Condition Scripts sparingly — prefer Data Change for event-driven logic
  - Keep all scripts under 50 lines; call library functions for complex operations
  - Log errors to a dedicated InTouch tag or the Galaxy logger
- Tag organization in InTouch:
  - Use Galaxy-referenced tags (ArchestrA attributes) as the primary data source
  - Minimize local InTouch tags — use only for display-local state (popup visibility, navigation state)
  - Document all tag sources and update rates in the project documentation

**ArchestrA Object Toolkit:**
- When creating custom ArchestrA objects:
  - Define UDAs (User Defined Attributes) with proper data types, engineering units, and quality handling
  - Implement scripts in the object's scripting tab using the `Me.` reference for self-attributes
  - Use `Execute` scripts for periodic processing and `DataChange` scripts for event-driven logic
  - Expose only necessary attributes for external binding — keep internal state private
  - Use extensions for standard behaviors: History, Alarm, Security
- Custom primitive development:
  - Use the Graphic Toolbox for reusable graphic elements
  - Define custom properties and animation links for parameterizable graphics
  - Test custom objects thoroughly in a development Galaxy before deploying to production

**AVEVA Historian Integration:**
- Configure history on ArchestrA attributes using the Historian extension:
  - Set storage rate based on process dynamics: fast-changing (1s), normal (5-10s), slow (30-60s)
  - Apply deadband filtering (absolute or percentage) to reduce storage without losing significant changes
  - Use `Retrieval Mode` settings appropriate for each data type: interpolated for analog, delta for digital
- Query historical data using the AVEVA Historian Client API or Historian REST API
- Use AVEVA Insight or InTouch trends for real-time and historical trend displays
- Configure tiered storage: online (fast SSD, 30-90 days), near-line (standard storage, 1-5 years), archive (7+ years)
{{/if}}

{{#if (eq industrial.scadaPlatform "factorytalk")}}
**Platform: FactoryTalk (Rockwell Automation)**

**FactoryTalk View SE:**
- Organize displays in a logical hierarchy matching the physical plant layout:
  ```
  Displays/
    PlantOverview/
    Area01_RawMaterials/
    Area02_Processing/
    Area03_Packaging/
    CommonPopups/
    Faceplates/
  ```
- Use Global Objects for reusable equipment representations (motors, valves, PID loops)
- Parameterize Global Objects using tag placeholders (`#1`, `#2`, etc.) for flexible instantiation
- Use macros for repetitive configuration tasks and display generation
- VBA scripting guidelines:
  - Use VBA only when animation or expression capabilities are insufficient
  - Keep VBA code in reusable modules, not embedded in individual display elements
  - Handle errors explicitly with `On Error GoTo` — never let VBA errors silently fail
  - Use `TagGroup` reads for efficient multi-tag data access
  - Document all VBA modules with purpose, inputs, and dependencies

**FactoryTalk Optix:**
- For new projects, prefer FactoryTalk Optix over View SE for modern HMI development:
  - Use .NET-based development with C# scripting for advanced logic
  - Leverage the model-based design approach with reusable types and instances
  - Organize the project using the NetLogic pattern for separation of display and logic
  - Use data binding with OPC UA tags rather than direct controller references where possible
- NetLogic scripting best practices:
  ```csharp
  [ExportMethod]
  public void StartMotor()
  {
      var motorTag = Project.Current.GetVariable("Model/Area01/Motor01/Command/Start");
      if (motorTag == null)
      {
          Log.Error("StartMotor", "Motor tag not found");
          return;
      }
      motorTag.Value = true;
      Log.Info("StartMotor", "Start command issued for Motor01");
  }
  ```
- Use type/instance patterns to create reusable UI components with parameterized tag paths
- Apply role-based security using FactoryTalk Directory for user authentication and authorization

**Tag Structure:**
- Organize FactoryTalk tags using a hierarchical folder structure:
  - Data sources reference Logix controllers via RSLinx Enterprise or FactoryTalk Linx
  - HMI tags should map to controller tags — minimize derived HMI-only tags
  - Use tag naming that mirrors the controller program structure: `Program:MainProgram.Motor01.Running`
- Configure appropriate scan classes for different tag groups:
  - Fast (100-250ms): Critical process values, safety interlocks
  - Normal (500ms-1s): Standard process monitoring
  - Slow (5-10s): Configuration parameters, non-critical status

**FactoryTalk Historian:**
- Configure FactoryTalk Historian SE or ME for process data archiving
- Use PI-compatible data compression (exception and compression deadbands) for efficient storage
- Organize historian tags in a hierarchy matching the plant model
- Configure collection rates based on process dynamics and reporting requirements
- Use FactoryTalk VantagePoint or historian client tools for data retrieval and trend analysis

**FactoryTalk Alarms & Events:**
- Configure alarms at the controller level using Logix alarm instructions (ALMA, ALMD) when possible
- Use FactoryTalk Alarms & Events for centralized alarm aggregation and notification
- Configure alarm shelving and suppression capabilities for operator management
- Implement alarm journaling for regulatory compliance and event analysis
{{/if}}

{{#if (eq industrial.scadaPlatform "citect")}}
**Platform: Citect SCADA (Schneider Electric)**

**Cicode Scripting:**
- Organize Cicode functions by purpose in dedicated source files:
  ```
  cicode/
    motor_control.ci    # Motor equipment functions
    valve_control.ci    # Valve equipment functions
    alarm_helpers.ci    # Alarm management utilities
    navigation.ci       # Page navigation functions
    comms_helpers.ci    # Communication error handling
    global_init.ci      # Initialization routines
  ```
- Cicode function naming convention: `<Module>_<Action>` — `Motor_Start()`, `Alarm_AckAll()`, `Nav_GotoArea()`
- Use typed variables with explicit declarations — avoid Cicode's implicit typing for production code:
  ```cicode
  FUNCTION Motor_Start(STRING sMotorTag)
      INT iResult;
      INT iInterlock;

      iInterlock = TagRead(sMotorTag + ".Interlock");
      IF iInterlock = 0 THEN
          iResult = TagWrite(sMotorTag + ".CmdStart", 1);
          IF iResult <> 0 THEN
              ErrLog("Motor_Start failed for " + sMotorTag + " Error: " + IntToStr(iResult));
              RETURN -1;
          END
      ELSE
          Prompt("Cannot start " + sMotorTag + " - Interlock active");
          RETURN -2;
      END
      RETURN 0;
  END
  ```
- Use `ErrLog()` for error logging and `TraceMsg()` for debug-level tracing
- Use Cicode tasks (`TaskNew()`) for background processing — configure appropriate priority levels
- Handle communication errors gracefully: check tag quality before acting on values
- Use `FormNew()` / `FormRead()` for operator input dialogs with validation

**Page Organization:**
- Use template pages for consistent layout across all display pages:
  - Define a master template with navigation bar, alarm banner, status bar, and content area
  - Create equipment templates (genies) for standard equipment representations
  - Use super genies for parameterized popup displays (motor faceplates, valve details)
- Page naming convention: `<Area>_<Function>` — `CW_Overview`, `BLR_Detail01`
- Use include projects for multi-site standardization and code reuse
- Configure page-level security to restrict operator access by area and role

**Trends and Alarms:**
- Configure Citect trend definitions with appropriate sample periods based on process dynamics
- Use trend templates for consistent trend page layout across equipment types
- Configure the alarm system with Citect alarm categories, priorities (1-8), and fonts
- Use alarm summary pages with filtering by area, category, and priority
- Implement alarm help text for every configured alarm to assist operators

**Clustering and Redundancy:**
- Configure Citect server clustering for high availability:
  - Primary and standby I/O servers for each controller network
  - Redundant alarm and trend servers for data integrity
  - Report server redundancy for scheduled report generation
- Configure client-side failover to automatically connect to standby servers
- Monitor cluster health via the Citect Kernel process and system tags
- Test failover procedures during commissioning and quarterly thereafter
{{/if}}

{{#if (eq industrial.scadaPlatform "zenon")}}
**Platform: zenon (COPA-DATA)**

**Project Structure:**
- Use the zenon Engineering Studio to create a structured project:
  - **Variables**: Define process variables with proper data types, addressing, and limit values
  - **Screens**: Organize screens hierarchically by plant area and navigation level
  - **Functions**: Use zenon functions for navigation, alarming, and user actions
  - **Recipes**: Configure recipe groups for product and parameter management
  - **Users and Roles**: Define user administration with role-based access control
- Use the multi-project administration for enterprise deployments with shared resources
- Leverage the zenon project wizard and templates for standardized project creation

**STRATON IEC 61131-3 Integration:**
- Use zenon Logic (STRATON) for soft PLC programming directly within the zenon environment:
  - Program in Structured Text (ST), Ladder Diagram (LD), Function Block Diagram (FBD), or Sequential Function Chart (SFC) as appropriate
  - Follow IEC 61131-3 naming conventions for programs, function blocks, and variables
  - Use the zenon Logic variable mapping to connect STRATON variables directly to zenon process variables
  - Test all logic in simulation mode before deploying to the runtime
- Organize zenon Logic programs by function: `PRG_MotorControl`, `PRG_BatchSequence`, `PRG_AlarmLogic`
- Use Function Blocks (FBs) for reusable equipment control logic with standardized interfaces

**Variables and Screens:**
- Variable naming convention: `<Area>.<Equipment>.<Signal>` — `CW.Pump01.Running`, `BLR.TT001.Value`
- Configure limit values (high-high, high, low, low-low) and reaction matrices on analog variables
- Use the zenon screen types effectively:
  - Standard screens for process displays
  - Frame screens for navigation structure and embedded content
  - Faceplates for equipment detail popups
  - Template screens for reusable display patterns
- Apply zenon's dynamic screen generation using screen switches and parameterization
- Use the symbol library for standardized graphic elements across the project

**zenon Analyzer and Reporting:**
- Configure zenon Analyzer for production reporting, KPI dashboards, and data analysis
- Use standard report templates (OEE, energy, batch) and customize as needed
- Connect zenon Analyzer to the zenon SQL server or SCADA runtime for data retrieval
- Schedule automated report generation and distribution

**Multi-Project and Multi-Site:**
- Use zenon's integration project feature for multi-project communication
- Configure the zenon network for client-server and multi-server topologies
- Use the zenon Everywhere Server (HTML5) for web-based remote access
- Leverage zenon's multi-site management for centralized engineering with local runtimes
{{/if}}

{{#if (eq industrial.scadaPlatform "custom")}}
**Platform: Custom SCADA/HMI**

- Document the custom SCADA/HMI architecture with clear component diagrams showing:
  - Data acquisition layer (protocol drivers, device connections)
  - Data processing layer (tag engine, alarm engine, historian)
  - Presentation layer (HMI clients, web dashboards, mobile interfaces)
  - Communication layer (internal messaging, external integrations)
- Follow ISA-101 HMI design standards for display hierarchy, navigation, and color conventions
- Implement a tag engine with support for scaling, quality propagation, alarming, and historical storage
- Use established design patterns for real-time systems:
  - Publisher-subscriber for data distribution to multiple consumers
  - Command pattern for operator actions with confirmation and undo capabilities
  - State machine pattern for equipment control sequences
- Ensure the custom system provides equivalent functionality to commercial SCADA platforms:
  - Redundancy and failover capabilities
  - User authentication and role-based access control
  - Alarm management with acknowledgment, shelving, and journaling
  - Historical data storage with configurable retention and compression
  - Audit trail for all operator actions and system events
{{/if}}

{{#if (eq industrial.scadaPlatform "none")}}
No specific SCADA/HMI platform is configured. When developing industrial visualization and control applications:
- Follow ISA-101 (Human Machine Interfaces) for display design principles
- Implement proper data quality handling — never display stale data without indication
- Use established color conventions: green for running/open, red for stopped/closed, gray for disconnected, yellow for alarm
- Provide alarm acknowledgment, shelving, and filtering capabilities
- Log all operator actions with timestamps and user identification
{{/if}}

### PLC/Controller Communication

{{#if (eq industrial.plcPlatform "siemens-s7")}}
**Platform: Siemens S7 (TIA Portal)**

**S7comm/S7comm+ Communication:**
- Use the appropriate communication protocol based on the controller generation:
  - S7-300/400: Classic S7comm (RFC 1006 over ISO-on-TCP, port 102)
  - S7-1200/1500: S7comm+ (optimized) or S7comm via `PUT/GET` (must be explicitly enabled)
  - For S7-1200/1500, prefer OPC UA server built into the CPU over S7comm when possible
- Configure connection resources carefully — each S7 CPU has a limited number of concurrent connections:
  - S7-1500: up to 64 connections (varies by CPU model)
  - S7-1200: up to 16 connections
  - Reserve connections for programming devices (PG/OP) and HMI panels

**Data Block Access Patterns:**
- Understand the difference between optimized and standard (S7-compatible) data blocks:
  - **Optimized blocks** (default on S7-1500): No fixed memory layout; access by symbolic name only; more memory efficient
  - **Standard blocks** (S7-300/400 compatible): Fixed memory layout; access by absolute address (DBx.DBWy); required for S7comm access
- For external systems accessing S7-1500 via S7comm, set the DB attribute to "Standard" (non-optimized) or use the OPC UA interface
- Data type mappings (S7 types to application types):
  | S7 Type | Size | Application Type | Notes |
  |---------|------|-----------------|-------|
  | BOOL | 1 bit | boolean | Bit-addressed within bytes |
  | BYTE/USINT | 1 byte | uint8 | |
  | INT | 2 bytes | int16 | Big-endian |
  | DINT | 4 bytes | int32 | Big-endian |
  | REAL | 4 bytes | float32 (IEEE 754) | Big-endian |
  | LREAL | 8 bytes | float64 (IEEE 754) | Big-endian, S7-1500 only |
  | STRING | 2+n bytes | string | First byte = max length, second = actual length |
  | WSTRING | 4+2n bytes | string (UTF-16) | S7-1500, 2-byte header + UTF-16 chars |
  | DATE_AND_TIME (DT) | 8 bytes | datetime | BCD encoded (S7-300/400) |
  | DTL | 12 bytes | datetime | Binary encoded (S7-1500) |

**Modular PLC Code Structure:**
- Use FB/DB pairs for modular equipment control:
  - Function Block (FB) contains the reusable control logic
  - Instance Data Block (DB) stores the state for each equipment instance
  - Standardize FB interfaces: `IN` for commands and setpoints, `OUT` for status, `IN_OUT` for references, `STATIC` for internal state
- Use Multi-Instance DBs to aggregate related FB instances into a single data block for efficient access
- Naming conventions for TIA Portal:
  - Function Blocks: `FB_<EquipType>` — `FB_Motor`, `FB_PIDLoop`, `FB_ValveCtrl`
  - Data Blocks: `DB_<Area>_<Function>` — `DB_CW_Motors`, `DB_BLR_Setpoints`
  - Organization Blocks: `OB_<Cycle>` — `OB_Main`, `OB_100ms`, `OB_Startup`
  - Functions (FC): `FC_<Utility>` — `FC_Scaling`, `FC_Comms`

**Diagnostics and Alarm Integration:**
- Use the S7-1500 built-in diagnostics buffer for system-level fault tracking
- Implement ALARM_S (S7-300/400) or PROGRAM_ALARM (S7-1500) for PLC-generated process alarms
- Use ProDiag for graphical sequence diagnostics on S7-1500
- Map PLC diagnostic information to SCADA alarm systems via data blocks or OPC UA alarm & conditions
{{/if}}

{{#if (eq industrial.plcPlatform "schneider-unity")}}
**Platform: Schneider Unity Pro / EcoStruxure Control Expert**

**Modicon Communication:**
- Primary communication protocols:
  - **Modbus TCP**: Native protocol for M340, M580, and Quantum PLCs — uses function codes for register-based access
  - **EtherNet/IP**: Supported on M580 and select M340 modules — use for Rockwell interoperability
  - **OPC UA**: Available on M580 with firmware V3.0+ — preferred for new SCADA integrations
- Configure Modbus TCP communication:
  - Default port 502; each PLC supports a configurable number of simultaneous connections
  - Use Unit ID (slave address) to differentiate between PLCs on the same network segment
  - Map application variables to Modbus registers in the controller configuration: `%MW` (holding registers), `%M` (coils)

**Data Exchange Patterns:**
- Use Derived Function Blocks (DFBs) for reusable control logic with standardized interfaces:
  ```
  DFB: Motor_Control
    Inputs:
      CMD_Start     : BOOL    (* Operator start command *)
      CMD_Stop      : BOOL    (* Operator stop command *)
      FB_Running    : BOOL    (* Field feedback running *)
      FB_Fault      : BOOL    (* Field feedback fault *)
      InterlockOK   : BOOL    (* Safety interlock chain *)
    Outputs:
      DO_Start      : BOOL    (* Output to contactor *)
      Running       : BOOL    (* Motor running status *)
      Faulted       : BOOL    (* Motor fault status *)
      AlarmWord     : WORD    (* Packed alarm bits *)
  ```
- Exchange data between the PLC and SCADA via structured data types mapped to Modbus register ranges
- Use a consistent memory allocation scheme:
  - `%MW0-999`: System and communication data
  - `%MW1000-4999`: Process area 1 data
  - `%MW5000-8999`: Process area 2 data
  - `%MW9000-9999`: Diagnostic and status data
- Document the register map exhaustively — it is the contract between PLC and SCADA

**Device Integration:**
- Use DTM (Device Type Manager) and FDT (Field Device Tool) for intelligent device integration
- Configure I/O modules and fieldbus devices (Profibus DP, ASi, IO-Link) through Unity/EcoStruxure
- Use explicit messaging for advanced device diagnostics and parameter access
- Map device diagnostic bits to the alarm system for predictive maintenance
{{/if}}

{{#if (eq industrial.plcPlatform "rockwell-studio5000")}}
**Platform: Rockwell Studio 5000 (Logix Designer)**

**EtherNet/IP Communication:**
- Configure Produced/Consumed tags for controller-to-controller data exchange:
  - Produced tags: Data published by the controller to the network at a configurable RPI (Requested Packet Interval)
  - Consumed tags: Data subscribed from another controller's produced tags
  - Set RPI based on process requirements: 10ms for high-speed, 100ms for standard, 500ms for slow
- Use Message (MSG) instructions for on-demand data exchange:
  - CIP Generic messages for reading/writing tags in remote controllers
  - Configure connection type (connected vs. unconnected) based on frequency and criticality
  - Handle MSG `.DN`, `.ER`, and `.EN` status bits for reliable communication

**Add-On Instructions (AOIs):**
- Use AOIs for reusable, encapsulated control logic:
  ```
  AOI: Motor_Control
    Input Parameters:
      Cmd_Start       BOOL    // Operator start command
      Cmd_Stop        BOOL    // Operator stop command
      Fb_Running      BOOL    // Field feedback
      Fb_Fault        BOOL    // Fault feedback
      Cfg_StartDelay  DINT    // Start confirmation time (ms)
    Output Parameters:
      Out_Run         BOOL    // Run output to field
      Sts_Running     BOOL    // Running status
      Sts_Faulted     BOOL    // Fault status
      Sts_AlarmCode   DINT    // Alarm code for HMI
    Local Tags:
      StartTimer      TIMER   // Internal start delay timer
      State           DINT    // State machine variable
  ```
- Version AOIs using the built-in version management — increment on every change
- Export AOI definitions (`.L5X`) for backup and cross-project reuse
- Never modify AOI logic without incrementing the version and testing all instances
- Create a standard AOI library for the organization: `Motor_Control`, `Valve_Control`, `PID_Enhanced`, `Analog_Scale`

**User-Defined Types (UDTs):**
- Design UDTs to match the AOI interface structure for HMI tag mapping:
  ```
  UDT: typ_Motor
    Cmd_Start       BOOL
    Cmd_Stop        BOOL
    Cmd_Reset       BOOL
    Sts_Running     BOOL
    Sts_Faulted     BOOL
    Sts_Ready       BOOL
    Cfg_StartDelay  DINT
    Pv_Current      REAL
    Pv_Speed        REAL
  ```
- Use UDT arrays for repeated equipment: `Motor[0]..Motor[19]` of type `typ_Motor`
- Map UDTs directly to HMI tag structures for consistent data access

**Controller-to-HMI Tag Mapping:**
- Expose controller tags to FactoryTalk HMI via the controller scope tag database
- Use alias tags for human-readable names when controller tag names are cryptic
- Configure HMI scan rates to match process criticality — do not over-poll controllers
- Use controller-based alarming (ALMA, ALMD instructions) rather than HMI-based alarming where possible
{{/if}}

{{#if (eq industrial.plcPlatform "codesys")}}
**Platform: CODESYS**

**IEC 61131-3 Programming:**
- Follow IEC 61131-3 standards for all PLC programming:
  - **Structured Text (ST)**: Primary language for complex logic, calculations, and algorithms
  - **Ladder Diagram (LD)**: Use for discrete I/O logic and electrician-readable sequences
  - **Function Block Diagram (FBD)**: Use for continuous control and signal processing
  - **Sequential Function Chart (SFC)**: Use for batch sequences and state machines
  - **Instruction List (IL)**: Deprecated — do not use for new development
- Naming conventions:
  - Programs: `PRG_<Function>` — `PRG_MainControl`, `PRG_BatchSequence`
  - Function Blocks: `FB_<EquipType>` — `FB_Motor`, `FB_Valve`, `FB_PIDLoop`
  - Functions: `FC_<Utility>` — `FC_Scale`, `FC_Clamp`, `FC_BitPack`
  - Global Variable Lists: `GVL_<Scope>` — `GVL_Inputs`, `GVL_Outputs`, `GVL_System`
  - Data types (DUTs): `T_<TypeName>` — `T_MotorStatus`, `T_RecipeData`
- Use VAR_INPUT, VAR_OUTPUT, VAR_IN_OUT, and VAR for proper encapsulation of function block interfaces
- Avoid global variables for inter-FB communication — use explicit input/output connections

**Library Management:**
- Organize reusable code into CODESYS libraries:
  - Create a library project for each functional domain (motor control, analog processing, communications)
  - Version libraries using semantic versioning: `MotorLib 1.2.0`
  - Use library namespaces to prevent naming conflicts across libraries
  - Pin library versions in application projects — do not use "newest" resolution
- Standard library dependencies:
  - Use the CODESYS standard libraries (Standard, Util, IoStandard) for basic operations
  - Use CAA libraries for file system, timer, and network operations
  - Document all third-party library dependencies and their versions

**OPC UA Server Configuration:**
- Enable the CODESYS OPC UA server on the controller for SCADA communication:
  - Mark variables for OPC UA exposure using the `{attribute 'OPC.UA.DA' := '1'}` pragma
  - Organize the OPC UA address space to mirror the application's functional structure
  - Configure appropriate OPC UA security policies (Basic256Sha256 minimum) and user authentication
  - Set the publishing interval based on client requirements (100ms minimum for real-time displays)
- Use the CODESYS symbol configuration to define which symbols are accessible via OPC UA
- Test OPC UA connectivity with UaExpert or a similar OPC UA client tool during commissioning
{{/if}}

{{#if (eq industrial.plcPlatform "beckhoff-twincat")}}
**Platform: Beckhoff TwinCAT 3**

**TcCOM Modules and PLC Runtime:**
- Architect TwinCAT solutions using the modular TcCOM (TwinCAT Component Object Model) framework:
  - PLC Runtime (Tc3_PlcRuntime): IEC 61131-3 soft PLC executing on the Windows real-time kernel
  - C++ modules: For high-performance algorithms, custom drivers, and real-time signal processing
  - .NET modules: For non-real-time integration with enterprise systems and databases
- Organize PLC projects with a clear module structure:
  ```
  TwinCAT Project/
    PLC/
      PLC_Main/           # Main PLC project
        POUs/             # Program Organization Units
          Programs/       # Main programs (PRG)
          FunctionBlocks/ # Reusable FBs
          Functions/      # Stateless functions
          Actions/        # FB actions
        DUTs/             # Data Unit Types (structs, enums)
        GVLs/             # Global Variable Lists
        Libraries/        # Referenced libraries
    I-O/                  # I/O configuration
    Motion/               # NC/CNC motion configuration (if applicable)
    C++/                  # C++ real-time modules (if applicable)
  ```

**ADS Communication from .NET/C#:**
- Use the TwinCAT ADS .NET library (`TwinCAT.Ads`) for external application integration:
  ```csharp
  using TwinCAT.Ads;

  // Connect to TwinCAT PLC runtime
  using var client = new AdsClient();
  client.Connect(AmsNetId.Local, 851); // 851 = PLC Runtime 1

  // Create symbol handles for efficient repeated access
  var handle = client.CreateVariableHandle("MAIN.Motor01.Status.Running");
  try
  {
      bool isRunning = (bool)client.ReadAny(handle, typeof(bool));

      // Write a command
      var cmdHandle = client.CreateVariableHandle("MAIN.Motor01.Command.Start");
      client.WriteAny(cmdHandle, true);
      client.DeleteVariableHandle(cmdHandle);
  }
  finally
  {
      client.DeleteVariableHandle(handle);
  }

  // Use notifications for event-driven data updates (preferred over polling)
  client.AdsNotification += (sender, e) => {
      bool value = BitConverter.ToBoolean(e.Data.ToArray(), 0);
      Console.WriteLine($"Motor running state changed: {value}");
  };
  var notifSettings = new NotificationSettings(AdsTransMode.OnChange, 100, 0);
  client.AddDeviceNotification("MAIN.Motor01.Status.Running", 1, notifSettings, null);
  ```
- Use ADS notifications (`AddDeviceNotification`) for change-driven updates instead of polling with `Read`
- Manage ADS connection lifecycle carefully — reconnect on communication loss with exponential backoff
- Use the `TwinCAT.Ads.Reactive` extensions for Rx-based reactive programming patterns

**EtherCAT Device Integration:**
- Configure EtherCAT devices in the TwinCAT I/O tree:
  - Scan the EtherCAT network to detect all connected devices
  - Link EtherCAT PDO (Process Data Objects) to PLC variables in the mapping configuration
  - Configure DC (Distributed Clocks) for synchronized operation across all EtherCAT devices
  - Set appropriate cycle times based on the application requirements (250us to 10ms typical)
- Use the CoE (CANopen over EtherCAT) interface for device parameterization via SDOs
- Implement EtherCAT diagnostic monitoring in the PLC: link state, frame errors, working counter

**Real-Time Task Configuration:**
- Configure PLC tasks with appropriate cycle times:
  - **High priority (250us-1ms)**: Motion control, fast I/O, safety-related functions
  - **Normal priority (1-10ms)**: Standard process control, PID loops, sequencing
  - **Low priority (50-100ms)**: Communication, diagnostics, non-critical monitoring
- Monitor task execution time via the TwinCAT System Manager — ensure tasks complete within their cycle time
- Use the TwinCAT real-time core isolation to dedicate CPU cores to critical tasks
- Configure the Windows real-time settings (base time, CPU affinity) through the TwinCAT System Manager
{{/if}}

{{#if (eq industrial.plcPlatform "none")}}
When communicating with PLCs and controllers:
- Document the complete register/tag map between the controller and the application
- Implement connection monitoring with automatic reconnection and exponential backoff
- Handle communication timeouts gracefully — display stale data indicators in the HMI
- Validate data types and byte ordering at the integration boundary
- Log all communication errors with timestamps and context for troubleshooting
{{/if}}

### Industrial Protocol Implementation

{{#if (eq industrial.protocol "opcua")}}
**Protocol: OPC UA (IEC 62541)**

**Client Implementation:**
- Implement OPC UA client connections following these patterns:
  1. **Discovery**: Use `FindServers` and `GetEndpoints` to discover available servers and their security capabilities
  2. **Connection**: Create a secure channel and session with appropriate security policy and authentication
  3. **Browse**: Navigate the server's address space to discover available nodes
  4. **Subscribe**: Create subscriptions with monitored items for real-time data updates
  5. **Read/Write**: Use `Read` and `Write` service calls for on-demand data access
- Prefer subscriptions over polling — subscriptions reduce network traffic and provide change-driven updates:
  ```
  Subscription Settings:
    Publishing Interval: 500ms (adjust to process requirements)
    Max Keep-Alive Count: 10
    Max Notifications per Publish: 1000
    Priority: 0 (default)

  Monitored Item Settings:
    Sampling Interval: 250ms
    Queue Size: 1 (latest value) or higher for event-driven data
    Discard Policy: DiscardOldest
    Filter: Deadband (absolute or percent) for analog values
  ```
- Implement robust reconnection logic:
  - Detect disconnection via session status or communication timeout
  - Attempt reconnection with exponential backoff (1s, 2s, 4s, 8s... max 60s)
  - Transfer existing subscriptions to the new session using `TransferSubscriptions` when possible
  - If transfer fails, recreate subscriptions from the stored configuration
- Handle `ServiceResult` and `StatusCode` on every operation — never assume success

**Security Configuration:**
- Configure OPC UA security according to the deployment environment:
  - **Security Policy**: Use `Basic256Sha256` (minimum) or `Aes128_Sha256_RsaOaep` — never use `None` in production
  - **Message Security Mode**: `SignAndEncrypt` for production; `Sign` only where encryption overhead is prohibitive
  - **Authentication**: Username/password, X.509 certificate, or both — never use anonymous in production
- Certificate management:
  - Generate application instance certificates with proper fields (ApplicationUri, SubjectName)
  - Store trusted server certificates and CA certificates in the application trust store
  - Implement certificate validation: check validity period, chain of trust, revocation status
  - Rotate certificates before expiration — plan for 1-2 year validity periods
- Use the OPC UA Global Discovery Server (GDS) for enterprise-scale certificate management

**Information Model Design:**
- When defining custom OPC UA information models:
  - Extend standard companion specifications (e.g., OPC UA for Machinery, OPC UA for Devices) rather than creating from scratch
  - Define custom ObjectTypes, VariableTypes, and ReferenceTypes in a NodeSet2.xml file
  - Use namespaces to separate custom types from standard OPC UA types
  - Model physical equipment as ObjectType instances with properties, variables, and methods
  - Apply engineering unit information (EURange, EngineeringUnits) to all analog variables

**OPC UA Pub/Sub:**
- For large-scale data distribution, consider OPC UA Pub/Sub over MQTT or UADP transport:
  - Configure WriterGroups, DataSetWriters, and PublishedDataSets
  - Use MQTT transport for cloud integration and UADP for local high-performance distribution
  - Apply security at the transport and message level (encryption, signing)

**Historical Data Access:**
- Use OPC UA Historical Access (HA) for querying time-series data from historian servers:
  - `ReadRawModifiedDetails`: Raw historical values with optional bounds
  - `ReadProcessedDetails`: Aggregated values (average, min, max, count) over time intervals
  - `ReadAtTimeDetails`: Interpolated values at specific timestamps
- Handle continuation points for large result sets — iterate until the continuation point is null
{{/if}}

{{#if (eq industrial.protocol "modbus")}}
**Protocol: Modbus (TCP/RTU)**

**Register Map Documentation:**
- Maintain a comprehensive register map as the definitive contract between devices and the application:
  ```
  | Address | Type     | Name              | Data Type | Scale | Unit  | R/W | Description           |
  |---------|----------|-------------------|-----------|-------|-------|-----|-----------------------|
  | 40001   | Holding  | Motor01_Speed     | UINT16    | 0.1   | RPM   | R   | Motor 1 actual speed  |
  | 40002   | Holding  | Motor01_Current   | UINT16    | 0.01  | A     | R   | Motor 1 current       |
  | 40003   | Holding  | Motor01_SpeedSP   | UINT16    | 0.1   | RPM   | R/W | Motor 1 speed setpt   |
  | 40010   | Holding  | Motor01_Status    | UINT16    | -     | bits  | R   | Bit 0=Run, 1=Fault    |
  | 00001   | Coil     | Motor01_CmdStart  | BOOL      | -     | -     | R/W | Motor 1 start cmd     |
  | 00002   | Coil     | Motor01_CmdStop   | BOOL      | -     | -     | R/W | Motor 1 stop cmd      |
  | 30001   | Input    | Temp_Sensor01     | INT16     | 0.1   | degC  | R   | Temperature sensor 1  |
  ```
- Document Modbus function codes used in the application:
  - FC01: Read Coils (discrete outputs)
  - FC02: Read Discrete Inputs
  - FC03: Read Holding Registers
  - FC04: Read Input Registers
  - FC05: Write Single Coil
  - FC06: Write Single Register
  - FC15: Write Multiple Coils
  - FC16: Write Multiple Registers
- Use FC03/FC16 for multi-register reads/writes to minimize transaction count

**Polling Strategy:**
- Design the polling schedule based on data priority and process dynamics:
  | Priority | Interval | Content | Example |
  |----------|----------|---------|---------|
  | Critical | 100-250ms | Safety interlocks, trip status | Emergency stop, safety gates |
  | High | 250-500ms | Active process values, commands | Motor speed, valve position |
  | Normal | 1-2s | Standard monitoring | Temperatures, pressures, flows |
  | Low | 5-10s | Configuration, diagnostics | Set points, device status |
  | On-demand | Manual trigger | Recipes, parameters | Download on operator request |
- Group contiguous registers into single read requests (up to 125 registers per FC03 read)
- Implement read-ahead and block optimization to maximize bus utilization
- Stagger polling groups to avoid burst traffic on the network

**Error Handling and Reconnection:**
- Handle Modbus exception responses (codes 01-06) with appropriate recovery actions:
  - 01 (Illegal Function): Log and disable the failing function code — check device compatibility
  - 02 (Illegal Data Address): Check register map against actual device configuration
  - 03 (Illegal Data Value): Validate data range before writing
  - 04 (Slave Device Failure): Retry with backoff; alert if persistent
  - 06 (Slave Device Busy): Retry after a short delay (100-500ms)
- Implement connection-level error handling:
  - TCP connection timeout: 3-5 seconds
  - Response timeout: 1-2 seconds (adjust for network latency)
  - Retry count: 3 attempts before marking the device as offline
  - Reconnection backoff: 1s, 2s, 5s, 10s, 30s, 60s
- Propagate communication quality to the tag system — mark data as stale when the device is unreachable

**Byte Order Handling:**
- Modbus uses big-endian (network byte order) for 16-bit register values
- For 32-bit values spanning two registers, the byte order varies by device manufacturer:
  - **Big-endian (AB CD)**: Most common — high word first (register N), low word first (register N+1)
  - **Little-endian (CD AB)**: Low word first, high word second — Schneider and some others
  - **Mid-big-endian (BA DC)**: Byte-swapped within words
  - **Mid-little-endian (DC BA)**: Byte-swapped and word-swapped
- **Always verify the byte order** with the device manufacturer's documentation and test with known values
- Document the byte order for each device type in the register map
{{/if}}

{{#if (eq industrial.protocol "profinet")}}
**Protocol: PROFINET**

**GSD/GSDML File Management:**
- Install the correct GSDML (General Station Description Markup Language) file for every PROFINET device:
  - Obtain GSDML files from the device manufacturer's website — use the version matching the device firmware
  - Store GSDML files in a project library for version control and reuse across projects
  - Import GSDML files into the engineering tool (TIA Portal, CODESYS, etc.) before device configuration
- Verify device identification: VendorID, DeviceID, and firmware version must match the GSDML

**Real-Time Communication:**
- Configure PROFINET communication classes based on requirements:
  - **RT (Real-Time)**: Standard cyclic data exchange, 1-10ms cycle time — sufficient for most process control
  - **IRT (Isochronous Real-Time)**: Deterministic sub-millisecond communication — required for motion control and high-speed synchronization
- Configure update times (send clock) based on the control loop requirements:
  - Fast I/O: 1-4ms update time
  - Standard control: 8-16ms update time
  - Monitoring: 32-128ms update time
- Use PROFINET IO for standard I/O communication; use PROFINET CBA for component-based automation

**Diagnostic Handling:**
- Implement PROFINET diagnostic processing in the PLC program:
  - Monitor the IO device status (IOPS — IO Provider Status) for each configured device
  - Process channel diagnostics for module-level and channel-level fault detection
  - Use the diagnostic interrupt OB (OB82 in Siemens) for immediate fault response
- Map PROFINET diagnostic information to the SCADA alarm system:
  - Device offline/online state changes
  - Module-level diagnostics (short circuit, wire break, configuration mismatch)
  - Channel-level diagnostics (over-range, under-range, calibration errors)
- Log all PROFINET topology changes and device replacements for maintenance records
{{/if}}

{{#if (eq industrial.protocol "ethernetip")}}
**Protocol: EtherNet/IP (CIP)**

**CIP Messaging:**
- Use implicit (I/O) messaging for real-time cyclic data exchange:
  - Configure assembly instances for input and output data
  - Set the RPI (Requested Packet Interval) based on process requirements: 10-100ms typical
  - Use multicast for produced data when multiple consumers need the same data
- Use explicit messaging for on-demand operations:
  - Configuration reads/writes to device parameters
  - Diagnostic data retrieval
  - Firmware updates and device management
- CIP connection types:
  - **Class 1** (I/O): Real-time cyclic data for process control — uses UDP
  - **Class 3** (Explicit): Request/response for configuration — uses TCP

**Assembly Configuration:**
- Define input and output assemblies to match the device's data structure:
  - Document the assembly mapping with byte-level detail for every device type
  - Use fixed assembly instances (100, 101, 150, etc.) according to the device profile
  - Verify data alignment — CIP uses little-endian byte order within assemblies
- For Logix controllers, map assembly data directly to controller tags using I/O tree configuration

**Scanner/Adapter Setup:**
- Configure the EtherNet/IP scanner (typically the PLC) with:
  - Connection path to each adapter (device): IP address and slot/port routing
  - RPI values per connection — balance between responsiveness and network utilization
  - Connection timeout multiplier: 4x RPI is the default; increase for unreliable networks
- Monitor connection status in the PLC program:
  - Check the `ConnectionFaulted` bit on each I/O module
  - Implement graceful degradation when devices go offline — hold last known values or switch to safe state
  - Log connection events (connect, disconnect, timeout) for maintenance analysis
{{/if}}

{{#if (eq industrial.protocol "bacnet")}}
**Protocol: BACnet (ASHRAE 135)**

- Use BACnet/IP for Ethernet-based building and facility automation integration
- Object types and property access:
  - Analog Input/Output/Value: Process measurements and setpoints
  - Binary Input/Output/Value: Discrete status and commands
  - Multi-State Input/Output/Value: Enumerated values (modes, states)
  - Schedule, Calendar: Time-based control sequences
  - Trend Log: Historical data recording
  - Notification Class: Alarm routing configuration
- Use COV (Change of Value) subscriptions for event-driven data updates — avoid polling where possible
- Configure BACnet device instances with unique Device Object identifiers across the BACnet network
- Use the BACnet discovery service (Who-Is / I-Am) for initial device enumeration
- Implement BACnet alarm and event notifications (intrinsic and algorithmic reporting)
{{/if}}

{{#if (eq industrial.protocol "mqtt")}}
**Protocol: MQTT / Sparkplug B**

**Topic Namespace Design:**
- Use the Sparkplug B topic namespace for industrial IoT applications:
  ```
  spBv1.0/<group_id>/<message_type>/<edge_node_id>/<device_id>

  Examples:
  spBv1.0/Plant01/NBIRTH/Gateway01         # Edge node birth certificate
  spBv1.0/Plant01/NDATA/Gateway01           # Edge node data
  spBv1.0/Plant01/DBIRTH/Gateway01/Motor01  # Device birth certificate
  spBv1.0/Plant01/DDATA/Gateway01/Motor01   # Device data
  spBv1.0/Plant01/NDEATH/Gateway01          # Edge node death certificate
  spBv1.0/Plant01/DDEATH/Gateway01/Motor01  # Device death certificate
  spBv1.0/Plant01/DCMD/Gateway01/Motor01    # Device command
  ```
- For non-Sparkplug MQTT implementations, design a hierarchical topic structure:
  ```
  <company>/<site>/<area>/<equipment>/<signal_type>/<signal_name>
  Example: acme/plant01/cooling/pump01/status/running
  ```
- Use retained messages for current state so new subscribers receive the latest value immediately
- Configure QoS levels based on data criticality:
  - QoS 0 (at most once): High-frequency telemetry where occasional loss is acceptable
  - QoS 1 (at least once): Standard process data — preferred for most industrial data
  - QoS 2 (exactly once): Commands and configuration changes — use sparingly due to overhead

**Sparkplug B Birth/Death Certificates:**
- Implement the Sparkplug B state management lifecycle:
  1. **NBIRTH** (Node Birth): Sent when an edge node connects — contains the complete metric definition (names, types, metadata)
  2. **DBIRTH** (Device Birth): Sent for each device on the edge node — defines all device metrics
  3. **NDATA/DDATA** (Data): Sent on data change — contains only changed metrics (report by exception)
  4. **NDEATH/DDEATH** (Death): Published via MQTT Last Will and Testament (LWT) — indicates the node/device is offline
  5. **NCMD/DCMD** (Command): Sent from the application to the edge node/device — write commands
- Configure the MQTT broker with appropriate LWT settings for each edge node
- The primary application (SCADA/IIoT platform) must track birth/death state to know which data is current

**Metric Payload Format:**
- Use Sparkplug B protobuf-encoded payloads for efficient binary serialization:
  ```
  Metric {
    name: "Motor01/Speed"
    timestamp: 1706000000000  // Unix epoch milliseconds
    datatype: 9               // Float
    float_value: 1487.5
    metadata {
      description: "Motor 01 Actual Speed"
      units: "RPM"
    }
  }
  ```
- Include metadata (engineering units, description, data type) in BIRTH messages — omit from DATA messages for efficiency
- Use the `is_historical` flag for store-and-forward data that was buffered during connectivity loss
- Batch multiple metric changes into a single MQTT message to reduce message overhead
{{/if}}

{{#if (eq industrial.protocol "s7comm")}}
**Protocol: S7comm (Siemens S7 Communication)**

**Connection Pool Management:**
- Implement connection pooling for S7comm clients:
  - Each S7 TCP connection supports one concurrent request — use multiple connections for parallel access
  - Pool size recommendation: 2-4 connections per CPU for moderate SCADA systems
  - Implement connection health checks (periodic read of a known DB) to detect silent failures
  - Handle connection recycling — close and reopen connections every 24 hours to prevent resource leaks
- Monitor S7 CPU connection resources — do not exhaust the available connection slots:
  - S7-300: ~14 connections total
  - S7-400: ~32-64 connections depending on CPU
  - S7-1500: ~32-64 connections depending on CPU and firmware
  - S7-1200: ~8-16 connections

**Data Block Addressing:**
- Use structured addressing to read/write S7 data blocks:
  ```
  DB<number>.DB<type><offset>

  Examples:
  DB100.DBX0.0     # Bit 0 of byte 0 in DB100 (BOOL)
  DB100.DBB0       # Byte 0 in DB100 (BYTE/USINT)
  DB100.DBW2       # Word at byte 2 in DB100 (INT/UINT)
  DB100.DBD4       # Double word at byte 4 in DB100 (DINT/REAL)
  DB100.DBX8.0     # Bit 0 of byte 8 in DB100 (BOOL)
  ```
- Always use even byte offsets for WORD and DWORD access to avoid alignment issues
- Read contiguous byte ranges in a single request and parse locally for efficiency:
  - Maximum PDU size: 240 bytes (S7-300), 480 bytes (S7-400), 960 bytes (S7-1500)
  - Optimize by grouping reads within the same DB into the fewest possible requests

**Performance Optimization:**
- Group register reads by data block and contiguous address ranges to minimize round trips
- Use multi-variable read/write requests to read from multiple DBs in a single PDU
- Implement read caching with configurable staleness for non-critical data points
- Avoid reading the same data from multiple clients — use a single data concentrator that distributes to subscribers
- Monitor request/response latency and adjust polling intervals if roundtrip times exceed thresholds
{{/if}}

{{#if (eq industrial.protocol "custom")}}
**Custom Protocol Implementation:**

- Document the custom protocol specification thoroughly:
  - Frame structure (header, payload, checksum, trailer)
  - Byte order (big-endian/little-endian)
  - Data types and their wire representations
  - Request/response message pairs
  - Error codes and exception handling
  - Timing requirements (timeout, retry, keepalive)
- Implement the protocol in a dedicated driver/adapter module with a clean interface:
  - Connection management (connect, disconnect, reconnect)
  - Data read/write operations with timeout handling
  - Subscription/notification mechanism for data changes
  - Error propagation and quality indicators
- Use protocol buffers, FlatBuffers, or a well-documented binary format for custom payloads
- Implement thorough logging of protocol exchanges at configurable verbosity levels
- Write integration tests using protocol simulators or recorded traffic playback
{{/if}}

{{#if (oneOf industrial.safetyLevel "sil1" "sil2" "sil3" "sil4")}}
### Functional Safety Requirements

**Safety Integrity Level: {{industrial.safetyLevel}}**

{{#if (eq industrial.safetyLevel "sil1")}}
**SIL 1 — Safety Integrity Level 1**
(Target: PFDavg 0.1 to 0.01 for low-demand mode; PFH 10^-6 to 10^-5 per hour for high-demand/continuous)

**Coding Standards:**
- Use a defined coding standard for all safety-related software — document deviations with justification
- Apply defensive programming: validate all inputs, check return values, use assertions for assumptions
- Avoid dynamic memory allocation in safety-critical code paths
- Use only well-tested language features — no compiler-specific extensions in safety functions
- Prohibit pointer arithmetic and recursive functions in safety-critical modules

**Testing:**
- Achieve minimum 90% statement coverage and 80% branch coverage on safety-related code
- Perform peer code review for all safety-related modules — minimum one reviewer
- Execute a defined set of functional safety tests covering normal operation, fault conditions, and boundary values
- Document all test cases with expected results and traceability to safety requirements
- Conduct integration testing of safety functions with the target hardware

**Process:**
- Maintain a safety requirements specification (SRS) traceable to the risk assessment
- Perform a V&V review of safety function logic against the SRS before deployment
- Document the safety lifecycle phase for each safety function (design, implementation, test, validation)
{{/if}}

{{#if (eq industrial.safetyLevel "sil2")}}
**SIL 2 — Safety Integrity Level 2**
(Target: PFDavg 0.01 to 0.001 for low-demand mode; PFH 10^-7 to 10^-6 per hour for high-demand/continuous)

**All SIL 1 requirements apply, plus:**

**Coding Standards (Highly Recommended / Recommended):**
- Use structured programming exclusively — no unstructured jumps (GOTO) in safety code
- Apply strong typing and explicit type conversions — no implicit casts
- Limit function complexity: maximum cyclomatic complexity of 10 for safety functions
- Use a static analysis tool (e.g., Polyspace, PC-lint, Coverity) to detect potential defects
- Enforce coding standard compliance with automated tools in the CI pipeline

**Testing (Highly Recommended):**
- Achieve minimum 95% statement coverage, 90% branch coverage, and MC/DC (Modified Condition/Decision Coverage) for critical decision logic
- Perform independent testing — the tester must not be the developer of the safety function
- Create a traceability matrix linking: hazards > safety requirements > design > code > test cases > test results
- Execute fault injection testing to verify safe failure behavior
- Test all diagnostics and self-test functions under simulated fault conditions
- Conduct regression testing after every change to safety-related code

**Process:**
- Implement configuration management with formal change control for all safety-related artifacts
- Perform a Safety Analysis (FMEA, FTA, or equivalent) of the software architecture
- Conduct a design review with documented findings and resolution tracking
- Maintain a safety case document that provides an argument for the adequacy of the safety functions
{{/if}}

{{#if (eq industrial.safetyLevel "sil3")}}
**SIL 3 — Safety Integrity Level 3**
(Target: PFDavg 0.001 to 0.0001 for low-demand mode; PFH 10^-8 to 10^-7 per hour for high-demand/continuous)

**All SIL 1 and SIL 2 requirements apply, plus:**

**Coding Standards (Highly Recommended):**
- Consider the use of formal methods for critical safety logic (model checking, formal verification)
- Enforce strict modular design with defined interfaces and no hidden data dependencies
- Use certified safety libraries and compilers where available (e.g., IEC 61508 SIL 3 pre-certified libraries)
- Apply software diversity for critical functions — implement the same safety function with two independent methods and compare results
- Prohibit: dynamic memory allocation, recursion, function pointers (except via certified patterns), self-modifying code

**Testing (Highly Recommended):**
- Achieve 100% branch coverage and MC/DC coverage on all safety-related code
- Perform independent V&V (Verification and Validation) — the V&V team must be organizationally independent from the development team
- Execute exhaustive boundary value testing and equivalence class testing
- Perform back-to-back testing against a reference model or simulation
- Test under worst-case timing, memory, and environmental conditions
- Use a proven-in-use argument with documented operational history where applicable

**Process:**
- Establish a formal safety lifecycle plan before development begins
- Use semi-formal methods for specification (e.g., state diagrams, decision tables, truth tables)
- Produce a comprehensive safety case document with:
  - Hazard and risk analysis results
  - Safety requirements allocation
  - Design architecture rationale
  - V&V evidence (test reports, analysis reports, review records)
  - Residual risk assessment
- Conduct a Functional Safety Assessment (FSA) at each lifecycle phase gate
{{/if}}

{{#if (eq industrial.safetyLevel "sil4")}}
**SIL 4 — Safety Integrity Level 4**
(Target: PFDavg 0.0001 to 0.00001 for low-demand mode; PFH 10^-9 to 10^-8 per hour for high-demand/continuous)

**All SIL 1, SIL 2, and SIL 3 requirements apply, plus:**

**Coding Standards (Mandatory):**
- Formal specification of all safety requirements using mathematical notation (Z, VDM, B-Method, TLA+)
- Formal verification of critical algorithms — mathematical proof of correctness
- Use only certified compilers and development tools with documented tool qualification (T2/T3 per IEC 61508)
- Implement N-version programming (minimum 2 independent implementations) for all safety functions
- Use certified safety PLCs (e.g., Siemens S7-1500F, Schneider Modicon M580 Safety, Rockwell GuardLogix) for all safety function execution
- Prohibit all forms of dynamic behavior: no dynamic memory, no dynamic binding, no variadic functions

**Testing (Mandatory):**
- 100% MC/DC coverage plus path coverage for all safety-critical modules
- Formal proof of absence of runtime errors (array bounds, division by zero, overflow)
- Independent V&V with formal assessment at every lifecycle phase
- Performance testing under absolute worst-case conditions with documented margins
- Statistical testing with quantified reliability targets
- Operational profile-based testing to validate failure rate claims

**Process:**
- Full formal safety lifecycle compliant with IEC 61508 Part 3
- All artifacts must be configuration-controlled with formal change management
- Independent Functional Safety Assessment at every phase (concept, design, implementation, test, validation)
- Formal safety case with mathematical risk argumentation
- Regulatory body review and approval required in most jurisdictions
{{/if}}

**V-Model Lifecycle (All SIL Levels):**
```
Safety Requirements Specification     <---->  Safety Validation
    |                                              ^
    v                                              |
Safety Architecture Design            <---->  Integration Testing
    |                                              ^
    v                                              |
Detailed Design                       <---->  Module Testing
    |                                              ^
    v                                              |
Implementation (Coding)               <---->  Unit Testing
```
- Each left-side phase produces artifacts that are verified by the corresponding right-side phase
- Traceability must be maintained bidirectionally: requirement > design > code > test

**Change Management for Safety Functions:**
- All changes to safety-related software require a formal impact analysis before implementation
- Changes must be reviewed and approved by the safety function owner and the functional safety engineer
- After any change, execute the full regression test suite for affected safety functions
- Re-validate the safety case if the change affects the safety architecture or safety requirements
- Document every change with: justification, impact analysis, implementation details, test results, approval

**Proof Test Procedures:**
- Define proof test intervals based on the SIL level and the required PFDavg/PFH
- Document proof test procedures for every safety function: steps, expected results, pass/fail criteria
- Record all proof test results and maintain them as part of the safety lifecycle documentation
- If a proof test fails, initiate the incident management process and increase the test frequency until resolved
{{/if}}

{{#if (oneOf industrial.securityStandard "iec62443" "nist-csf" "nerc-cip")}}
### OT Cybersecurity

{{#if (eq industrial.securityStandard "iec62443")}}
**Standard: IEC 62443 (Industrial Automation and Control Systems Security)**

**Zone and Conduit Model:**
- Segment the OT network into security zones based on:
  - Functional requirements (which systems need to communicate)
  - Security level requirements (how critical the assets are)
  - Risk assessment results (what threats apply to each zone)
- Define zones and conduits:
  ```
  Zone: Level 3 - Site Operations
    Assets: Historian, SCADA Server, Engineering Workstation
    Target SL: SL 2
    Conduit: L3-L2 (to control zone) — firewalled, monitored

  Zone: Level 2 - Area Control
    Assets: HMI Servers, OPC UA Gateway, Application Servers
    Target SL: SL 3
    Conduit: L2-L1 (to controller zone) — restricted protocols only

  Zone: Level 1 - Basic Control
    Assets: PLCs, RTUs, Safety Controllers
    Target SL: SL 3
    Conduit: L1-L0 (to field devices) — physical access controlled

  Zone: Level 0 - Process
    Assets: Sensors, Actuators, Drives
    Target SL: SL 1 (physical security)

  Zone: IDMZ (Industrial DMZ)
    Assets: Data diode, Protocol gateway, Patch server
    Target SL: SL 3
    Conduit: IT-IDMZ and IDMZ-OT — strict firewall rules, no direct IT-OT path
  ```
- **No direct communication between IT (enterprise) and OT (process control) networks** — all data exchange routes through the IDMZ

**Security Level Target Mapping:**
- Map IEC 62443 Security Levels (SL) to implementation requirements:
  | Security Level | Target | Description | Key Requirements |
  |---------------|--------|-------------|-----------------|
  | SL 1 | Casual | Prevent casual/unintentional violation | Identification, authentication, basic access control |
  | SL 2 | Intentional (simple) | Prevent intentional violation using simple means | Role-based access, encrypted communications, audit logging |
  | SL 3 | Intentional (sophisticated) | Prevent sophisticated attacks with moderate resources | Multi-factor auth, network monitoring, IDS/IPS, integrity verification |
  | SL 4 | Intentional (extended) | Prevent state-sponsored level attacks | All SL 3 plus advanced persistent threat detection, formal verification |

**Network Segmentation (Purdue Model):**
```
Level 5: Enterprise Network (IT)
    |
   [Enterprise Firewall]
    |
Level 4: Site Business Network
    |
   [IDMZ / Data Diode]
    |
Level 3: Site Operations (Historian, SCADA Server)
    |
   [Industrial Firewall / IDS]
    |
Level 2: Area Supervisory (HMI, Engineering WS)
    |
   [Managed Industrial Switch / VLAN]
    |
Level 1: Basic Control (PLC, RTU, DCS)
    |
   [Physical Isolation / Fieldbus]
    |
Level 0: Process (Sensors, Actuators)
```

**Hardening Checklists for SCADA Servers:**
- Operating system hardening:
  - Remove unnecessary services, roles, and features
  - Disable USB storage and removable media auto-run
  - Apply CIS Benchmarks or DISA STIGs for the server OS
  - Configure host-based firewall with default-deny rules
  - Enable audit logging for authentication, authorization, and system events
  - Disable remote desktop unless required; if enabled, use NLA and restrict source IPs
- Application hardening:
  - Change all default passwords and disable default accounts
  - Enable SCADA application audit logging
  - Configure session timeouts (15 minutes for inactive sessions)
  - Disable unnecessary SCADA services and protocols
  - Restrict SCADA administration to authorized workstations by IP
- Maintain a hardening checklist per system type (SCADA server, historian, engineering workstation, HMI terminal)

**Patch Management Workflow:**
1. Monitor vendor security advisories (Siemens ProductCERT, Schneider PSIRT, Rockwell SecurityAdvisory, CISA ICS-CERT)
2. Assess patch criticality and applicability within 48 hours of advisory release
3. Test patches in a non-production environment that mirrors the production OT configuration
4. Schedule patch deployment during a planned maintenance window
5. Create a system backup/snapshot before applying patches
6. Apply patches and verify system functionality with a defined smoke test
7. Document the patch deployment: date, systems affected, patch IDs, test results, rollback plan
8. Patches addressing actively exploited vulnerabilities must be fast-tracked (48-72 hours)

**Remote Access:**
- Use a dedicated remote access solution for OT (not shared with IT VPN):
  - Multi-factor authentication required for all remote OT access
  - Session recording and audit logging for all remote sessions
  - Time-limited access with explicit approval workflow
  - Jump server / bastion host architecture — no direct connection from external to OT assets
  - Break-glass procedure for emergency access with post-incident review
{{/if}}

{{#if (eq industrial.securityStandard "nist-csf")}}
**Standard: NIST Cybersecurity Framework (with SP 800-82 OT Guidance)**

- Apply the NIST CSF core functions to OT systems:

**Identify:**
- Maintain a complete OT asset inventory: controllers, HMI stations, network devices, field devices
- Document all communication flows between OT assets and between IT/OT zones
- Conduct risk assessments annually and after significant system changes
- Classify OT assets by criticality to the production process

**Protect:**
- Implement network segmentation between IT and OT environments
- Use role-based access control on all OT systems with individual accounts (no shared credentials)
- Encrypt communications where supported (OPC UA, HTTPS, SSH) — document exceptions for legacy devices
- Maintain system backups: PLC programs, SCADA configurations, historian data, network device configs
- Conduct cybersecurity awareness training for all OT personnel annually

**Detect:**
- Deploy network monitoring (IDS/passive monitoring) on OT networks — use OT-aware tools (Claroty, Nozomi, Dragos)
- Monitor authentication events and configuration changes on all SCADA servers and engineering workstations
- Establish baseline network behavior and alert on anomalies
- Integrate OT security events with the enterprise SIEM where possible (via the IDMZ)

**Respond:**
- Maintain an OT-specific incident response plan that accounts for process continuity
- Define incident severity levels with corresponding response procedures and escalation paths
- Conduct tabletop exercises annually simulating OT cyber incidents
- Coordinate with IT incident response while maintaining OT operational authority

**Recover:**
- Maintain tested backup and restoration procedures for all critical OT systems
- Define recovery time objectives (RTO) and recovery point objectives (RPO) for each OT system
- Document system rebuild procedures that can be executed by OT operations staff
- Conduct recovery drills semi-annually
{{/if}}

{{#if (eq industrial.securityStandard "nerc-cip")}}
**Standard: NERC CIP (Critical Infrastructure Protection)**

**BES Cyber System Identification:**
- Identify and classify all BES (Bulk Electric System) Cyber Systems:
  - **High Impact**: Control centers and backup control centers
  - **Medium Impact**: Transmission stations, generation facilities above thresholds
  - **Low Impact**: All other BES Cyber Systems
- Maintain the BES Cyber System inventory with: asset name, classification, responsible entity, physical location

**Electronic Security Perimeter (ESP):**
- Define the ESP boundary for each high/medium impact BES Cyber System
- Document all Electronic Access Points (EAPs) at the ESP boundary
- Implement access controls at every EAP: firewall rules, authentication, logging
- Conduct ESP boundary reviews quarterly and after any network change

**CIP Standards Compliance:**
- **CIP-002**: BES Cyber System categorization — review annually
- **CIP-003**: Security management controls — policies, delegations, awareness
- **CIP-004**: Personnel and training — background checks, role-based training, access revocation within 24 hours
- **CIP-005**: Electronic security perimeters — network segmentation, remote access controls
- **CIP-006**: Physical security — physical access controls, visitor logs, monitoring
- **CIP-007**: System security management — ports and services, patching, malware prevention, logging
- **CIP-008**: Incident reporting and response — 1-hour initial reporting for CIP incidents
- **CIP-009**: Recovery plans — tested backup and recovery procedures
- **CIP-010**: Configuration change management — baseline configuration, vulnerability assessments
- **CIP-011**: Information protection — BES Cyber System Information (BCSI) handling and disposal
- **CIP-013**: Supply chain risk management — vendor risk assessment, integrity verification

**Evidence and Documentation:**
- Maintain auditable evidence for every CIP requirement
- Store evidence for a minimum of 3 calendar years plus the current year
- Conduct internal compliance reviews quarterly
- Prepare for NERC audit readiness: organized evidence repository, designated compliance contacts
{{/if}}
{{/if}}

{{#if industrial.historian}}
### Historian & Time-Series Data Management

**Tag Naming Convention:**
- Use a hierarchical naming structure that reflects the physical plant:
  ```
  <Site>.<Area>.<Equipment>.<Signal>

  Examples:
  PlantA.CoolingWater.Pump01.Speed
  PlantA.CoolingWater.Pump01.DischargePressure
  PlantA.Boiler.BLR01.SteamTemp
  PlantA.Boiler.BLR01.FeedWaterFlow
  PlantA.Packaging.Line03.PacksPerMinute
  ```
- Use consistent abbreviations documented in a tag naming standard: `Temp`, `Press`, `Flow`, `Level`, `Speed`, `Pos`
- Include engineering unit suffixes for clarity when multiple units are possible: `_DegC`, `_Bar`, `_M3H`
- Reserve prefixes for calculated/virtual tags: `CALC.`, `AGG.`, `PRED.`
- Maintain a tag dictionary that maps every historian tag to its source (PLC address, OPC item, SCADA tag)

**Data Compression Strategies:**
- Configure compression settings to balance storage efficiency with data fidelity:
  | Method | Description | When to Use |
  |--------|-------------|-------------|
  | Exception Deadband | Only store when value changes by more than the deadband | All analog tags — set to 0.5-2% of span |
  | Compression Deadband (Swinging Door) | Compress linear trends into start/end points | Slow-changing analog values (temperatures, levels) |
  | Step Detection | Store on every change regardless of magnitude | Digital/discrete tags (running, fault, state) |
  | Minimum Period | Do not store faster than this interval | High-frequency tags where sub-second is unnecessary |
  | Maximum Period | Force a store at least this often | Ensure no gaps longer than this (60-300s typical) |
- Configure exception and compression settings per tag based on process dynamics:
  - Fast-changing (motor speed, flow): Exception deadband 1%, compression deviation 2%, no maximum compression time
  - Slow-changing (temperature, level): Exception deadband 0.5%, compression deviation 1%, max compression 300s
  - Digital (status bits, alarms): Exception on change, no compression, store every transition
- Test compression settings with representative data before deploying to production

**Retention Policies:**
- Define tiered retention based on data resolution:
  | Tier | Resolution | Retention | Storage |
  |------|-----------|-----------|---------|
  | Raw | As-received (compressed) | 90 days - 1 year | Fast SSD/NVMe |
  | Downsampled | 1-minute averages, min, max | 2-5 years | Standard disk |
  | Aggregated | Hourly/daily/shift summaries | 10+ years | Archive storage |
  | Regulatory | Raw data for regulatory signals | Per regulation (often 5-7 years) | Tamper-evident archive |
- Implement automated data grooming jobs that downsample and archive according to the retention schedule
- Never delete raw data for safety-instrumented or regulatory signals without explicit policy approval
- Monitor historian disk usage and set alerts at 70% and 85% capacity

**Query Optimization:**
- For trend displays, request only the resolution needed for the screen width:
  - 1000-pixel-wide trend: request ~1000 data points maximum (interpolated or plot values)
  - Use the historian's `Plot` or `Interpolated` retrieval mode to get server-side reduced data
  - Avoid requesting raw data for time ranges longer than 1 hour unless the user explicitly asks for raw
- Use server-side aggregation functions (Average, Minimum, Maximum, Count, StdDev) for dashboards and reports
- Cache frequently-requested aggregations (OEE, daily production) rather than recalculating from raw data
- For ad-hoc analysis, provide access to raw data via a dedicated reporting interface with query limits

**Data Quality and Status Codes:**
- Propagate data quality through the entire data chain: field device > PLC > SCADA > historian > reports
- Standard quality indicators:
  - **Good**: Value is current and reliable
  - **Uncertain**: Value may not reflect the current state (stale, sensor degraded)
  - **Bad**: Value is not usable (communication failure, sensor fault, out of range)
  - **Substituted**: Value was manually entered or overridden by an operator
- Display quality indicators in trends: good values as solid lines, uncertain as dashed, bad as gaps
- Log all quality transitions for diagnostic purposes
- Never interpolate across bad-quality gaps — display the gap honestly
{{/if}}

{{#if industrial.alarmManagement}}
### Alarm Management (ISA-18.2 / IEC 62682)

**Alarm Philosophy:**
- Maintain a written alarm philosophy document that defines:
  - Purpose: "An alarm indicates an abnormal process condition that requires operator action within a defined timeframe"
  - What constitutes an alarm vs. an event vs. a status message
  - Alarm priority definitions with response time requirements
  - Target alarm rates and performance KPIs
  - Roles and responsibilities for alarm system management
- An alarm must only exist if all of the following are true:
  1. It indicates an abnormal condition
  2. An operator response is required
  3. The operator has sufficient time to respond
  4. A defined corrective action exists

**Priority Matrix:**
- Define alarm priority using a risk-based matrix (urgency x consequence):

  | | **Negligible** | **Minor** | **Moderate** | **Major** | **Catastrophic** |
  |---|---|---|---|---|---|
  | **Immediate** (<5 min) | 3-Medium | 2-High | 1-Critical | 1-Critical | 1-Critical |
  | **Prompt** (5-30 min) | 4-Low | 3-Medium | 2-High | 1-Critical | 1-Critical |
  | **Extended** (30 min - shift) | Journal | 4-Low | 3-Medium | 2-High | 1-Critical |
  | **Deferred** (>shift) | Journal | Journal | 4-Low | 3-Medium | 2-High |

- Priority level definitions:
  - **Priority 1 (Critical)**: Immediate safety or environmental risk; operator must respond within 5 minutes
  - **Priority 2 (High)**: Significant process or equipment risk; operator must respond within 15 minutes
  - **Priority 3 (Medium)**: Moderate process deviation; operator should respond within 30 minutes
  - **Priority 4 (Low)**: Minor deviation; operator awareness required within the shift
  - **Journal**: Logged for record-keeping; no operator action required (NOT an alarm — it is an event)

**State-Based Alarming:**
- Design alarm setpoints that adapt to the current operating state:
  - Define equipment states (Off, Starting, Running, Stopping, Faulted, Maintenance)
  - Configure alarm setpoints, priorities, and enable/disable per state:
    ```
    Motor Temperature High Alarm:
      State: Off        -> Alarm disabled (motor is expected to be cold)
      State: Starting   -> Setpoint 70 degC, Priority 3, Delay 30s
      State: Running    -> Setpoint 85 degC, Priority 2, Delay 10s
      State: Stopping   -> Setpoint 90 degC, Priority 3, Delay 60s
      State: Maintenance -> Alarm suppressed (maintenance override)
    ```
- Implement state transitions through the PLC or SCADA with clear documentation of the state machine
- Log all state transitions with timestamps for alarm analysis

**Alarm Rationalization:**
- Conduct alarm rationalization for every configured alarm:
  - Document: cause, consequence, corrective action, priority, setpoint, deadband, delay
  - Assign an owner (operations role) responsible for each alarm
  - Review the alarm database annually — remove or reclassify alarms that do not meet the alarm criteria
- Use the Master Alarm Database (MADB) as the single source of truth for all alarm configurations
- Track the alarm rationalization status: rationalized, approved, implemented, tested, commissioned
- Target: 100% of configured alarms should be rationalized and documented

**Alarm KPIs (ISA-18.2 Recommended Benchmarks):**
| KPI | Target | Manageable | Overloaded |
|-----|--------|------------|------------|
| Average alarms per 10 minutes | < 1 | 1-2 | > 2 |
| Peak alarms per 10 minutes | < 10 | 10-20 | > 20 |
| Standing alarms | < 5 | 5-10 | > 10 |
| Chattering alarms (>5/min) | 0 | < 5 tags | > 5 tags |
| Stale alarms (>24h unacknowledged) | 0 | < 3 | > 3 |
| Priority distribution | P1: <5%, P2: <15%, P3: ~30%, P4: ~50% | | |

- Monitor these KPIs continuously and report weekly/monthly
- Investigate and resolve any chattering alarms within 48 hours — apply deadband, delay, or state-based filtering
- Address alarm floods (>10 alarms per 10 min) by implementing consequential alarm suppression

**First-Out Alarming:**
- Implement first-out alarming for trip and shutdown analysis:
  - Capture the exact sequence and timestamps of alarms leading to a trip event
  - Use sub-millisecond timestamp resolution for trip sequence recording
  - Display the first-out alarm prominently on the trip analysis display
  - Log the complete trip sequence to the historian for post-event analysis
- Configure sequence-of-events (SOE) recording for all safety system inputs with 1ms resolution minimum
{{/if}}

{{#if (oneOf industrial.redundancy "active-standby" "active-active" "ring")}}
### Redundancy Configuration

{{#if (eq industrial.redundancy "active-standby")}}
**Architecture: Active-Standby (Hot Standby)**

**Failover Procedures:**
- Configure automatic failover with the following parameters:
  - Heartbeat interval: 1-2 seconds between active and standby nodes
  - Failover timeout: 3-5 missed heartbeats before declaring the active node failed
  - Failover time target: < 10 seconds for SCADA servers, < 30 seconds for historian, < 1 second for controller pairs
- Failover sequence:
  1. Standby detects loss of heartbeat from active node
  2. Standby verifies the failure (to avoid false failover due to network glitch)
  3. Standby assumes the active role: acquires virtual IP, starts I/O communication, activates alarming
  4. Standby-now-active notifies connected clients and operators of the switchover
  5. Failed node is investigated and restored to standby role

**Heartbeat Monitoring:**
- Use a dedicated heartbeat network separate from the process data network where possible
- Monitor heartbeat status on both nodes — if the heartbeat network fails, do not trigger failover
- Log all heartbeat anomalies (late responses, missed beats) for trend analysis
- Configure SNMP or WMI monitoring on both nodes for hardware health (CPU, memory, disk, NIC)

**Split-Brain Prevention:**
- Implement quorum or witness mechanisms to prevent both nodes from becoming active simultaneously:
  - Use a third witness node (lightweight service on a separate server) to break ties
  - If the heartbeat network fails, the node that can reach the witness stays active
  - If both nodes lose the witness, the currently-active node retains the active role (conservative approach)
- If split-brain is detected, immediately alert operations and trigger manual intervention
- Test split-brain scenarios during commissioning: disconnect the heartbeat, disconnect the process network, disconnect both
{{/if}}

{{#if (eq industrial.redundancy "active-active")}}
**Architecture: Active-Active**

**Load Balancing:**
- Distribute client connections across active nodes using:
  - DNS round-robin for simple distribution
  - Hardware or software load balancer with health checks for production systems
  - Client-side failover lists with automatic reconnection
- Balance load by function: Node A handles Areas 1-3, Node B handles Areas 4-6 — with mutual standby

**Session Synchronization:**
- Synchronize critical state between active nodes in real-time:
  - Alarm acknowledgment state: an alarm acknowledged on Node A must be reflected on Node B
  - Operator actions and command history
  - Recipe and setpoint changes
  - User session state for seamless reconnection
- Use a synchronization protocol (database replication, message queue, or vendor-specific sync) with < 2 second propagation delay
- Handle synchronization conflicts with a deterministic resolution policy: timestamp-based (last-write-wins) or priority-based

**Conflict Resolution:**
- When both nodes process the same command simultaneously:
  - Use optimistic concurrency with conflict detection — reject the second command and notify the operator
  - For read-only data (process values), use the most recent timestamp
  - For write operations (commands), use a distributed lock or single-writer pattern per equipment group
- Monitor synchronization lag — alert if it exceeds 5 seconds
{{/if}}

{{#if (eq industrial.redundancy "ring")}}
**Architecture: Ring Network Topology**

**MRP/RSTP Configuration:**
- Use Media Redundancy Protocol (MRP) for Siemens/PROFINET environments:
  - Configure one switch as MRP Manager (ring master) and all others as MRP Clients
  - Maximum 50 devices in the ring (IEC 62439-2)
  - Recovery time: < 200ms (typical), < 500ms (guaranteed by standard)
  - Only managed industrial switches supporting MRP may be used in the ring
- Use Rapid Spanning Tree Protocol (RSTP, IEEE 802.1w) for multi-vendor environments:
  - Configure root bridge priority and path costs to ensure predictable convergence
  - Recovery time: < 2 seconds (typical), < 30 seconds (worst case)
  - Configure BPDU guard on edge ports (connections to end devices) to prevent topology changes from unauthorized switches

**Recovery Time Requirements:**
- Define maximum acceptable recovery time based on the process impact:
  | Process Type | Max Recovery Time | Protocol |
  |-------------|------------------|----------|
  | Safety-related | < 10ms | PRP (Parallel Redundancy Protocol) or HSR |
  | Motion control | < 50ms | MRP or PRP |
  | Process control | < 200ms | MRP |
  | Monitoring | < 2s | RSTP |
- Test actual recovery times during commissioning by physically disconnecting ring segments
- Monitor ring status continuously — a broken ring still functions but has no redundancy
- Alert immediately when the ring is broken — it must be repaired before the next failure occurs
{{/if}}

**Network Redundancy Considerations (All Architectures):**
- Use redundant network paths between all critical system components
- Configure NIC teaming/bonding on SCADA servers for link redundancy
- Use managed industrial switches with port mirroring capability for network diagnostics
- Maintain a network architecture diagram that is updated with every change
- Test failover scenarios during commissioning and at least annually during maintenance windows
- Document the expected failover behavior and the maximum acceptable switchover time for every redundant pair
{{/if}}

{{#if industrial.edgeComputing}}
### Edge Computing & IoT Gateway

**Edge Gateway Deployment Patterns:**
- Deploy edge gateways as protocol translators between OT devices and IT/cloud systems:
  ```
  Field Devices (PLC, sensors)
      |
  [Industrial Protocol: S7comm, Modbus, EtherNet/IP]
      |
  Edge Gateway (Siemens IPC, AVEVA Edge, Ignition Edge, custom)
      |
  [IT Protocol: MQTT/Sparkplug B, OPC UA, HTTPS/REST]
      |
  Cloud/Enterprise (Azure IoT Hub, AWS IoT, historian, data lake)
  ```
- Edge gateway responsibilities:
  - Protocol translation (OT protocols to IT protocols)
  - Data preprocessing and filtering (reduce data volume before transmission)
  - Local buffering for store-and-forward during connectivity loss
  - Edge analytics (threshold monitoring, anomaly detection, simple ML inference)
  - Security boundary (firewall, TLS termination, certificate management)

**Data Preprocessing and Filtering:**
- Apply data reduction at the edge to minimize bandwidth and cloud costs:
  - Exception-based reporting: Only send data when values change beyond a threshold
  - Aggregation: Send 1-minute averages instead of raw 1-second data for non-critical signals
  - Event-driven: Send complete event packets (alarm trigger, equipment state change) immediately
  - Batch: Collect low-priority data and send in periodic batches (every 5-15 minutes)
- Calculate derived values at the edge when possible (equipment efficiency, running hours, energy consumption)
- Apply data quality filtering: suppress bad-quality data or annotate it before forwarding

**Store-and-Forward:**
- Implement persistent local storage for data buffering during connectivity loss:
  - Buffer capacity: minimum 72 hours of data at full production rates
  - Use a local database (SQLite, embedded time-series DB) or file-based queue for durability
  - Preserve data ordering and timestamps during forward delivery
  - Mark stored-and-forwarded data with an `is_historical` flag so consumers know it is not real-time
  - Monitor buffer utilization — alert when it exceeds 50% capacity (indicating prolonged connectivity loss)
- Test store-and-forward behavior:
  - Disconnect the uplink and verify data is buffered correctly
  - Reconnect and verify all buffered data is delivered in order
  - Verify behavior when the buffer fills completely (oldest-data-discarded vs. newest-data-discarded policy)

{{#if hasDocker}}
**Container Orchestration on Edge Devices:**
- Use lightweight container runtimes for edge deployment:
  - Docker Engine or containerd on industrial PCs with sufficient resources (4+ GB RAM, 32+ GB storage)
  - K3s (lightweight Kubernetes) for multi-container edge deployments
  - Balena or Azure IoT Edge for managed fleet deployment
- Container best practices for edge:
  - Use minimal base images (Alpine, distroless) to reduce attack surface and image size
  - Pin image versions with SHA digests — never use `latest` on production edge devices
  - Configure automatic restart policies for critical containers
  - Limit container resource usage (CPU, memory) to prevent one container from starving others
  - Mount persistent volumes for data buffers and configuration
- Implement over-the-air (OTA) update mechanisms with rollback capability:
  - Stage updates on a test edge device before fleet rollout
  - Use canary deployment: update 1 device, verify, then roll out to the fleet
  - Maintain the ability to roll back to the previous container version within 5 minutes
{{/if}}

**Edge-to-Cloud Synchronization:**
- Use MQTT with Sparkplug B as the preferred protocol for edge-to-cloud data transfer
- Implement TLS 1.2+ for all edge-to-cloud communication with mutual certificate authentication
- Design for intermittent connectivity — edge devices must operate autonomously when the cloud is unreachable
- Implement data deduplication at the cloud ingestion layer to handle store-and-forward replays
- Use cloud-to-edge command channels (MQTT DCMD, REST callbacks) for remote configuration and control
{{/if}}

{{#if industrial.mesIntegration}}
### MES Integration (ISA-95 / IEC 62264)

**ISA-95 Model Implementation:**
- Structure the MES integration according to the ISA-95 functional hierarchy:
  ```
  Level 4: Business Planning & Logistics (ERP)
      |
      | [B2MML / REST API / Message Queue]
      |
  Level 3: Manufacturing Operations Management (MES)
      |  - Production Management
      |  - Quality Management
      |  - Inventory/Material Management
      |  - Maintenance Management
      |
      | [OPC UA / Direct DB / Web Service]
      |
  Level 2: Monitoring, Supervisory Control (SCADA)
      |
  Level 1: Sensing & Manipulation (PLC)
      |
  Level 0: Production Process
  ```
- Implement the ISA-95 data exchange interfaces:
  - **Production Schedule**: ERP sends production orders to MES (work orders, bill of materials, routing)
  - **Production Performance**: MES sends actual production results back to ERP (quantities, times, material consumption)
  - **Quality Data**: MES sends quality test results and SPC data to the quality management system
  - **Material Movement**: MES tracks material consumption and production, reports inventory changes to ERP

**ISA-88 Batch Management:**
- If the process includes batch operations, implement the ISA-88 (IEC 61512) model:
  - **Physical Model**: Enterprise > Site > Area > Process Cell > Unit > Equipment Module > Control Module
  - **Procedural Model**: Procedure > Unit Procedure > Operation > Phase
  - **Recipe Model**: General > Site > Master > Control recipe
- Implement the batch state machine for each phase:
  ```
  IDLE -> RUNNING -> COMPLETE
    |       |          |
    v       v          v
  HELD   HOLDING    STOPPED
    |       |          |
    v       v          v
  RESTARTING  STOPPING  ABORTING
                         |
                         v
                       ABORTED
  ```
- Log all batch events (state transitions, parameter changes, material additions) with timestamps for batch record

**Production Data Exchange Formats:**
- Use B2MML (Business to Manufacturing Markup Language, based on ISA-95) for ERP-MES data exchange:
  - Production orders: `ProductionSchedule` with `ProductionRequest` elements
  - Production results: `ProductionPerformance` with `ProductionResponse` elements
  - Material definitions: `MaterialDefinition` with `MaterialLot` tracking
- For real-time integration, use OPC UA with ISA-95 companion specification (OPC UA for ISA-95)
- For asynchronous integration, use message queues (RabbitMQ, Kafka) with standardized message schemas
- Document every integration interface with: source system, destination system, data content, frequency, error handling

**OEE Calculation and Reporting:**
- Implement Overall Equipment Effectiveness (OEE) as the standard production efficiency metric:
  ```
  OEE = Availability x Performance x Quality

  Availability = (Planned Production Time - Downtime) / Planned Production Time
  Performance  = (Ideal Cycle Time x Total Count) / Operating Time
  Quality      = Good Count / Total Count
  ```
- Data sources for OEE calculation:
  - **Availability**: Equipment state changes from PLC/SCADA (running, stopped, faulted), scheduled downtime from MES
  - **Performance**: Production counters from PLC, ideal cycle time from product recipe/routing
  - **Quality**: Good/reject counts from quality inspection stations or PLC counters
- Classify downtime by category (planned maintenance, unplanned breakdown, changeover, material shortage) for Pareto analysis
- Report OEE at shift, daily, weekly, and monthly intervals
- Target benchmarks: World-class OEE >= 85%, Availability >= 90%, Performance >= 95%, Quality >= 99.9%

**ERP Integration Patterns:**
- Common integration patterns with ERP systems (SAP, Oracle, Microsoft Dynamics):
  - **Production Order Download**: ERP -> MES when production orders are released
  - **Production Confirmation**: MES -> ERP when production is complete (goods receipt, activity confirmation)
  - **Material Consumption**: MES -> ERP for goods issue of raw materials consumed
  - **Quality Notification**: MES -> ERP for quality events and inspection results
- Use middleware (SAP Plant Connectivity, AVEVA MES, Ignition MES module) for reliable data exchange
- Implement idempotent message processing — handle duplicate messages gracefully
- Log all ERP integration transactions with status (sent, acknowledged, failed) and retry counts
{{/if}}

### General Industrial Development Principles

**Deterministic Execution Awareness:**
- Understand that industrial control systems operate on deterministic scan cycles:
  - PLC scan cycle: typically 1-50ms — every line of PLC code executes every cycle
  - SCADA polling cycle: typically 250ms-5s — data freshness depends on the scan rate
  - Historian storage: asynchronous, buffered — not real-time
- Never introduce non-deterministic behavior (unbounded loops, dynamic allocation, garbage collection pauses) in code that interfaces with real-time control
- When reading process data in application code, consider the data's age: a value read from SCADA may be up to (poll interval + processing time) old
- Document timing assumptions for all critical data paths

**Real-Time Constraints and Scan Cycle Impact:**
- Any operation that blocks a PLC scan cycle or SCADA polling thread can cause:
  - Watchdog timeout and controller fault (PLC)
  - Data gaps and stale values in the HMI/SCADA
  - Missed alarm events and delayed operator notification
- Guidelines for SCADA-side development:
  - Keep tag processing callbacks under 10ms execution time
  - Use asynchronous I/O for database writes, file operations, and external API calls
  - Implement timeouts on all external communications (1-5 seconds maximum)
  - Use buffered writes to historian — never write synchronously in the tag processing thread

**Change Management for Industrial Systems:**
- All changes to OT systems must follow a formal Management of Change (MOC) process:
  1. Change request with description, justification, and risk assessment
  2. Impact analysis: which systems, processes, and safety functions are affected
  3. Review and approval by process owner, control engineer, and safety engineer (if safety-related)
  4. Implementation plan with step-by-step procedures, rollback plan, and test plan
  5. Execution during an approved maintenance window with operations personnel present
  6. Post-change testing: verify all modified functions, alarms, interlocks, and communications
  7. Documentation update: P&IDs, loop drawings, control narratives, network diagrams
  8. Close-out: sign-off by operations confirming the system is performing as expected
- Emergency changes (required for immediate safety or production restoration) may bypass the full MOC process but must be documented retroactively within 48 hours
{{#if isEnterprise}}
- Integrate the MOC process with the enterprise change management system (ServiceNow, JIRA, etc.)
- Maintain a change calendar that coordinates OT changes with production schedules
{{/if}}

**Commissioning and Acceptance Testing:**
- **FAT (Factory Acceptance Test):**
  - Conduct at the system integrator's facility before shipment to site
  - Verify all I/O point mapping, screen navigation, alarm configuration, and control logic
  - Use I/O simulation to test all control scenarios including fault conditions
  - Document all FAT results with screenshots, test data, and punch list items
- **SAT (Site Acceptance Test):**
  - Conduct at the installation site with actual field devices and process conditions
  - Verify all field wiring, signal ranges, and end-to-end data integrity
  - Test all safety functions with actual process interlocks
  - Conduct operator training during SAT using the actual system
  - Document all SAT results and obtain sign-off from operations before handover
- Maintain separate FAT and SAT test procedure documents with traceable test cases

**Documentation Requirements:**
- Maintain the following documentation and keep it current with every change:
  - **P&IDs (Piping and Instrumentation Diagrams)**: The authoritative reference for process instrumentation
  - **Loop Drawings**: Signal path from field device through marshaling to controller I/O
  - **Control Narratives**: Written description of control logic for each functional unit
  - **Network Architecture Diagrams**: All OT network connections, IP addresses, VLANs, and firewall rules
  - **Cause and Effect Matrices**: Input conditions mapped to output actions for interlocks and safety functions
  - **Alarm Rationalization Database**: Complete alarm documentation per ISA-18.2
  - **System Configuration Backups**: PLC programs, SCADA projects, switch configs, firewall rules
  - **Vendor Contact List**: Support contacts for all OT system components with contract details
- Store documentation in a version-controlled repository accessible to all authorized OT personnel
- Review documentation completeness annually as part of the management of change process

**Backup and Disaster Recovery:**
- Implement a comprehensive backup strategy for all OT systems:
  | System | Backup Frequency | Backup Type | Retention | Recovery Time Target |
  |--------|-----------------|-------------|-----------|---------------------|
  | PLC Programs | Every change + weekly | Full project export | 1 year (all versions) | 2 hours |
  | SCADA Project | Every change + daily | Full project backup | 90 days | 4 hours |
  | Historian Data | Daily incremental | Database backup | Per retention policy | 8 hours |
  | Network Configs | Every change + monthly | Config export | 1 year | 1 hour |
  | OS/Server Images | Monthly | Full system image | 3 images | 4 hours |
  | Safety PLC Programs | Every change | Full project export + audit trail | Life of system | 2 hours |
- Store backups in at least two locations: one on-site (for fast recovery) and one off-site (for disaster recovery)
- Test restoration from backup at least semi-annually — document the actual recovery time
- PLC programs must be verified (compare online vs. offline) monthly to detect unauthorized changes

**Training and Competency:**
- Define competency requirements for OT personnel by role:
  - **Operator**: HMI navigation, alarm response, basic troubleshooting, safety system awareness
  - **Control Technician**: PLC programming, SCADA configuration, network troubleshooting, instrument calibration
  - **Control Engineer**: System design, safety function development, integration architecture, cybersecurity
  - **OT Cybersecurity Specialist**: IEC 62443 compliance, network monitoring, incident response, vulnerability assessment
- Conduct role-specific training during system commissioning and refresher training annually
- Maintain training records for compliance and audit purposes
{{#if (oneOf industrial.safetyLevel "sil1" "sil2" "sil3" "sil4")}}
- Personnel working on safety-related systems must have documented competency in functional safety (IEC 61508/61511)
- Consider T"UV or exida Functional Safety Engineer certification for key personnel
{{/if}}

{{else}}
### Industrial Computing Defaults

- Follow ISA/IEC standards for all industrial system design: ISA-95 (MES), ISA-88 (Batch), ISA-18.2 (Alarms), ISA-101 (HMI)
- Implement proper network segmentation between IT and OT environments — use a DMZ architecture
- Use OPC UA as the preferred protocol for new SCADA integrations
- Design for redundancy: no single point of failure in critical control and monitoring systems
- Implement alarm management per ISA-18.2 — every alarm must have a documented cause, consequence, and corrective action
- Archive process data with appropriate compression and retention policies
- Follow a formal Management of Change process for all OT system modifications
- Conduct FAT and SAT for all new system deployments
- Maintain current documentation: P&IDs, network diagrams, control narratives, alarm databases
- Implement backup and disaster recovery procedures for all OT systems — test recovery annually
- Apply OT cybersecurity measures per IEC 62443 or applicable standard
- Train all OT personnel on system operation, safety procedures, and cybersecurity awareness
{{/if}}