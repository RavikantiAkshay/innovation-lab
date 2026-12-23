(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.BreakTheLiftSim = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const FAULTS = Object.freeze([
    Object.freeze({
      id: 'power-cut',
      label: 'Mains power cut',
      shortLabel: 'Power cut',
      description: 'Mains power fails while the lift is between floors.',
    }),
    Object.freeze({
      id: 'dusty-door-curtain',
      label: 'Dusty door safety curtain',
      shortLabel: 'Dusty curtain',
      description:
        'Dust blocks the door safety curtain sensor, so the doors keep reopening and the lift cannot start.',
    }),
    Object.freeze({
      id: 'dead-rescue-battery',
      label: 'Dead rescue (ARD) battery',
      shortLabel: 'Dead ARD battery',
      description:
        'The automatic rescue device (ARD) battery is dead, so on power failure the lift cannot move itself to the nearest floor.',
    }),
    Object.freeze({
      id: 'overload',
      label: 'Overloaded lift car',
      shortLabel: 'Overload',
      description:
        'Too many people or load above rated capacity; the overload switch prevents starting.',
    }),
    Object.freeze({
      id: 'mis-levelling',
      label: 'Mis-levelling at landing',
      shortLabel: 'Mis-levelling',
      description:
        'The lift stops noticeably above or below floor level, creating a step at the doorway.',
    }),
  ]);

  const FIXES = Object.freeze([
    Object.freeze({
      id: 'generator-backup',
      fixesFault: 'power-cut',
      label: 'Backup generator supply',
      shortLabel: 'Generator backup',
      description: 'Backup power restores supply after a short delay.',
    }),
    Object.freeze({
      id: 'clean-curtain',
      fixesFault: 'dusty-door-curtain',
      label: 'Clean door curtain sensor',
      shortLabel: 'Clean curtain',
      description: 'Curtain cleaned so the doors close normally.',
    }),
    Object.freeze({
      id: 'new-ard-battery',
      fixesFault: 'dead-rescue-battery',
      label: 'New ARD rescue battery',
      shortLabel: 'New ARD battery',
      description:
        'ARD moves the lift to the nearest floor and opens doors on power failure.',
    }),
    Object.freeze({
      id: 'offload-passengers',
      fixesFault: 'overload',
      label: 'Offload excess passengers',
      shortLabel: 'Offload passengers',
      description: 'Some passengers step out so the load stays within capacity.',
    }),
    Object.freeze({
      id: 'relevel-drive',
      fixesFault: 'mis-levelling',
      label: 'Recalibrate levelling drive',
      shortLabel: 'Relevel drive',
      description: 'Drive recalibrated so the lift stops level with the floor.',
    }),
  ]);

  const DEMO_SCENARIO = Object.freeze({
    faults: Object.freeze(['power-cut', 'dead-rescue-battery']),
    recommendedFix: 'new-ard-battery',
    label: 'Try the demo: power cut + dead rescue battery',
  });

  const FAULT_MAP = new Map(FAULTS.map((f) => [f.id, f]));
  const FIX_MAP = new Map(FIXES.map((f) => [f.id, f]));

  function normalizeFaults(faults) {
    if (faults == null) return [];
    const iterable =
      faults instanceof Set ? Array.from(faults) : Array.isArray(faults) ? faults : null;
    if (!iterable) {
      throw new TypeError('faults must be an array, a Set, or null/undefined');
    }
    const seen = new Set();
    const ordered = [];
    for (const id of iterable) {
      if (!FAULT_MAP.has(id)) {
        throw new Error(`Unknown fault ID: ${String(id)}`);
      }
      if (!seen.has(id)) {
        seen.add(id);
        ordered.push(id);
      }
    }
    return ordered;
  }

  function normalizeFix(fix) {
    if (fix == null || fix === '') return null;
    if (!FIX_MAP.has(fix)) {
      throw new Error(`Unknown fix ID: ${String(fix)}`);
    }
    return fix;
  }

  function makeEvent(step, id, time, actor, action, result, visual) {
    return {
      step,
      id,
      time,
      actor,
      action,
      result,
      visual,
    };
  }

  function describeIrrelevantFix(fixObj, unfixedFaultLabel) {
    if (!fixObj) return '';
    return ` Applying "${fixObj.label}" did not change this step because it does not address ${unfixedFaultLabel}.`;
  }

  function runScenario(faults, fix = null) {
    const orderedFaults = normalizeFaults(faults);
    const activeSet = new Set(orderedFaults);
    const activeFix = normalizeFix(fix);
    const fixObj = activeFix ? FIX_MAP.get(activeFix) : null;

    const has = (id) => activeSet.has(id);
    const fixedBy = (faultId, fixId) => has(faultId) && activeFix === fixId;

    const dustyActive = has('dusty-door-curtain');
    const dustyFixed = fixedBy('dusty-door-curtain', 'clean-curtain');
    const dustyUnfixed = dustyActive && !dustyFixed;

    const overloadActive = has('overload');
    const overloadFixed = fixedBy('overload', 'offload-passengers');
    const overloadUnfixed = overloadActive && !overloadFixed;

    const powerCutActive = has('power-cut');
    const powerCutFixed = fixedBy('power-cut', 'generator-backup');
    const powerCutUnfixed = powerCutActive && !powerCutFixed;

    const deadArdActive = has('dead-rescue-battery');
    const deadArdFixed = fixedBy('dead-rescue-battery', 'new-ard-battery');
    const deadArdUnfixed = deadArdActive && !deadArdFixed;

    const misLevelActive = has('mis-levelling');
    const misLevelFixed = fixedBy('mis-levelling', 'relevel-drive');
    const misLevelUnfixed = misLevelActive && !misLevelFixed;

    let outcome = 'not-trapped';
    let journey = 'succeeded';
    let tripHazard = false;
    let doorReopen = false;
    let overloadBuzzer = false;
    let turningPoint = '';
    let explanation = '';
    let headline = '';
    const timeline = [];

    if (dustyUnfixed) {
      outcome = 'not-trapped';
      journey = 'failed';
      doorReopen = true;
      headline = 'Not trapped — doors keep reopening at Ground floor';

      timeline.push(
        makeEvent(
          1,
          'door-curtain',
          2,
          'Door safety curtain',
          'Dust blocks the door safety curtain sensor. The doors try to close, detect a false obstruction, and reopen repeatedly.',
          'failed',
          {
            carFloor: 0,
            doors: 'reopening',
            power: 'mains',
            alarm: false,
            buzzer: false,
            trapped: false,
            passengers: 'waiting',
            tripHazard: false,
            statusLabel: 'Doors reopening',
          }
        ),
        makeEvent(
          2,
          'overload-switch',
          5,
          'Overload switch',
          'Not reached because the doors never remained closed long enough to check starting load.',
          'not-needed',
          {
            carFloor: 0,
            doors: 'open',
            power: 'mains',
            alarm: false,
            buzzer: false,
            trapped: false,
            passengers: 'waiting',
            tripHazard: false,
            statusLabel: 'Holding at G',
          }
        ),
        makeEvent(
          3,
          'normal-travel',
          9,
          'Normal travel',
          'Lift stays parked at Ground floor; the journey does not begin.',
          'not-needed',
          {
            carFloor: 0,
            doors: 'open',
            power: 'mains',
            alarm: false,
            buzzer: false,
            trapped: false,
            passengers: 'exiting',
            tripHazard: false,
            statusLabel: 'Journey failed',
          }
        ),
        makeEvent(
          4,
          'ard-rescue',
          13,
          'ARD rescue device',
          'Not needed because the lift never left Ground floor.',
          'not-needed',
          {
            carFloor: 0,
            doors: 'open',
            power: 'mains',
            alarm: false,
            buzzer: false,
            trapped: false,
            passengers: 'exiting',
            tripHazard: false,
            statusLabel: 'Parked at G',
          }
        ),
        makeEvent(
          5,
          'generator-backup',
          17,
          'Backup generator',
          'Not needed because the car is safely open at a landing.',
          'not-needed',
          {
            carFloor: 0,
            doors: 'open',
            power: 'mains',
            alarm: false,
            buzzer: false,
            trapped: false,
            passengers: 'exiting',
            tripHazard: false,
            statusLabel: 'Parked at G',
          }
        ),
        makeEvent(
          6,
          'levelling-check',
          20,
          'Levelling check',
          'Not reached because the lift did not travel to another floor.',
          'not-needed',
          {
            carFloor: 0,
            doors: 'open',
            power: 'mains',
            alarm: false,
            buzzer: false,
            trapped: false,
            passengers: 'exiting',
            tripHazard: false,
            statusLabel: 'Parked at G',
          }
        ),
        makeEvent(
          7,
          'alarm-intercom',
          23,
          'Alarm / intercom',
          'Always available as a last resort, but not needed because passengers can walk straight out at Ground floor.',
          'not-needed',
          {
            carFloor: 0,
            doors: 'open',
            power: 'mains',
            alarm: false,
            buzzer: false,
            trapped: false,
            passengers: 'exiting',
            tripHazard: false,
            statusLabel: 'Walk out safely',
          }
        )
      );

      turningPoint =
        'Door safety curtain — dust blocked the sensor, so the doors kept reopening and stopped the lift from starting.';
      explanation =
        'No one is trapped because the lift never moved away from Ground floor and the doors stay open so riders can walk out. The journey failed because dust blocked the door safety curtain sensor, which treated the doorway as obstructed and refused to let the lift depart.' +
        describeIrrelevantFix(fixObj, 'the dusty door safety curtain');
    } else if (overloadUnfixed) {
      outcome = 'not-trapped';
      journey = 'failed';
      overloadBuzzer = true;
      headline = 'Not trapped — overload buzzer prevents departure';

      timeline.push(
        makeEvent(
          1,
          'door-curtain',
          2,
          'Door safety curtain',
          dustyFixed
            ? 'Curtain sensor was cleaned, so the doorway beam is clear.'
            : 'Door safety curtain beam is clear before departure.',
          'acted',
          {
            carFloor: 0,
            doors: 'open',
            power: 'mains',
            alarm: false,
            buzzer: false,
            trapped: false,
            passengers: 'boarding',
            tripHazard: false,
            statusLabel: 'Curtain clear',
          }
        ),
        makeEvent(
          2,
          'overload-switch',
          5,
          'Overload switch',
          'Load exceeds rated capacity. The overload switch correctly detected the overload, sounded the buzzer, kept the doors open, and refused to start the lift.',
          'acted',
          {
            carFloor: 0,
            doors: 'open',
            power: 'mains',
            alarm: false,
            buzzer: true,
            trapped: false,
            passengers: 'waiting',
            tripHazard: false,
            statusLabel: 'Overload buzzer',
          }
        ),
        makeEvent(
          3,
          'normal-travel',
          9,
          'Normal travel',
          'Not started because the overload switch correctly held the car at Ground floor while overloaded.',
          'not-needed',
          {
            carFloor: 0,
            doors: 'open',
            power: 'mains',
            alarm: false,
            buzzer: true,
            trapped: false,
            passengers: 'exiting',
            tripHazard: false,
            statusLabel: 'Journey failed',
          }
        ),
        makeEvent(
          4,
          'ard-rescue',
          13,
          'ARD rescue device',
          'Not needed because the lift is parked safely at Ground floor with doors open.',
          'not-needed',
          {
            carFloor: 0,
            doors: 'open',
            power: 'mains',
            alarm: false,
            buzzer: true,
            trapped: false,
            passengers: 'exiting',
            tripHazard: false,
            statusLabel: 'Parked at G',
          }
        ),
        makeEvent(
          5,
          'generator-backup',
          17,
          'Backup generator',
          'Not needed because no journey began.',
          'not-needed',
          {
            carFloor: 0,
            doors: 'open',
            power: 'mains',
            alarm: false,
            buzzer: true,
            trapped: false,
            passengers: 'exiting',
            tripHazard: false,
            statusLabel: 'Parked at G',
          }
        ),
        makeEvent(
          6,
          'levelling-check',
          20,
          'Levelling check',
          'Not reached because the lift never departed Ground floor.',
          'not-needed',
          {
            carFloor: 0,
            doors: 'open',
            power: 'mains',
            alarm: false,
            buzzer: true,
            trapped: false,
            passengers: 'exiting',
            tripHazard: false,
            statusLabel: 'Parked at G',
          }
        ),
        makeEvent(
          7,
          'alarm-intercom',
          23,
          'Alarm / intercom',
          'Always available as a last resort, but not needed because excess riders can step out at Ground floor.',
          'not-needed',
          {
            carFloor: 0,
            doors: 'open',
            power: 'mains',
            alarm: false,
            buzzer: true,
            trapped: false,
            passengers: 'exiting',
            tripHazard: false,
            statusLabel: 'Step out safely',
          }
        )
      );

      turningPoint =
        'Overload switch — it correctly detected excess weight, sounded the buzzer, and refused to start the lift.';
      explanation =
        'No one is trapped because the overload switch did its job: it sounded the buzzer and kept the lift parked at Ground floor with doors open. The journey failed safely until excess passengers step out and the load is back within rated capacity.' +
        describeIrrelevantFix(fixObj, 'the overloaded lift car');
    } else {
      // Steps 1 & 2 pass; lift begins travelling from Ground (0) toward Floor 3.
      timeline.push(
        makeEvent(
          1,
          'door-curtain',
          2,
          'Door safety curtain',
          dustyFixed
            ? 'Curtain sensor was cleaned; infrared beam is clear and doors close smoothly.'
            : 'Door safety curtain beam is clear; doors close smoothly before departure.',
          'acted',
          {
            carFloor: 0,
            doors: 'closing',
            power: 'mains',
            alarm: false,
            buzzer: false,
            trapped: false,
            passengers: 'boarding',
            tripHazard: false,
            statusLabel: 'Doors closing',
          }
        ),
        makeEvent(
          2,
          'overload-switch',
          5,
          'Overload switch',
          overloadFixed
            ? 'Excess passengers stepped out, so the load is now within rated capacity.'
            : 'Car weight is within rated capacity; start is permitted.',
          'acted',
          {
            carFloor: 0,
            doors: 'closed',
            power: 'mains',
            alarm: false,
            buzzer: false,
            trapped: false,
            passengers: 'travelling',
            tripHazard: false,
            statusLabel: 'Load OK',
          }
        )
      );

      if (powerCutUnfixed) {
        if (deadArdUnfixed) {
          outcome = 'trapped';
          journey = 'interrupted';
          headline = 'TRAPPED between Floor 1 and Floor 2';

          timeline.push(
            makeEvent(
              3,
              'normal-travel',
              9,
              'Normal travel',
              'Mains power fails while the lift is between Floor 1 and Floor 2. The brakes hold the car stationary in the shaft.',
              'failed',
              {
                carFloor: 1.5,
                doors: 'closed',
                power: 'cut',
                alarm: false,
                buzzer: false,
                trapped: false,
                passengers: 'travelling',
                tripHazard: false,
                statusLabel: 'Power cut mid-shaft',
              }
            ),
            makeEvent(
              4,
              'ard-rescue',
              13,
              'ARD rescue device',
              'The automatic rescue device (ARD) tries to move the lift to the nearest floor, but its rescue battery is dead so the car cannot move.',
              'failed',
              {
                carFloor: 1.5,
                doors: 'closed',
                power: 'cut',
                alarm: false,
                buzzer: false,
                trapped: true,
                passengers: 'trapped',
                tripHazard: false,
                statusLabel: 'ARD battery dead',
              }
            ),
            makeEvent(
              5,
              'generator-backup',
              17,
              'Backup generator',
              'No backup generator fix is applied in this scenario, so mains power is not restored.',
              'not-needed',
              {
                carFloor: 1.5,
                doors: 'closed',
                power: 'cut',
                alarm: false,
                buzzer: false,
                trapped: true,
                passengers: 'trapped',
                tripHazard: false,
                statusLabel: 'No backup supply',
              }
            ),
            makeEvent(
              6,
              'levelling-check',
              20,
              'Levelling check',
              'Not reached because the car is halted between Floor 1 and Floor 2 and never reached a landing.',
              'not-needed',
              {
                carFloor: 1.5,
                doors: 'closed',
                power: 'cut',
                alarm: false,
                buzzer: false,
                trapped: true,
                passengers: 'trapped',
                tripHazard: false,
                statusLabel: 'Stuck between floors',
              }
            ),
            makeEvent(
              7,
              'alarm-intercom',
              24,
              'Alarm / intercom',
              'Passengers press the emergency alarm and intercom button to call building staff and trained lift rescue technicians.',
              'acted',
              {
                carFloor: 1.5,
                doors: 'closed',
                power: 'cut',
                alarm: true,
                buzzer: false,
                trapped: true,
                passengers: 'trapped',
                tripHazard: false,
                statusLabel: 'Alarm active',
              }
            )
          );

          turningPoint =
            'Dead ARD rescue battery — a mains power cut alone would not have trapped anyone; the dead rescue battery stopped the lift from bringing passengers to the nearest floor.';
          explanation =
            'Passengers are trapped between Floor 1 and Floor 2 until external rescue responds to the alarm and intercom. The mains power cut stopped normal travel, but a power cut alone is survivable when the automatic rescue device (ARD) works. The dead ARD rescue battery is the turning point that prevented rescue and trapped people inside.' +
            describeIrrelevantFix(fixObj, 'the power cut or the dead ARD battery');
        } else {
          // Power cut unfixed, ARD battery healthy (absent fault or replaced by new-ard-battery).
          outcome = 'not-trapped';
          journey = 'interrupted';
          tripHazard = misLevelUnfixed;
          headline = misLevelUnfixed
            ? 'Not trapped — rescued at Floor 1 (trip hazard step)'
            : 'Not trapped — ARD rescued passengers to Floor 1';

          timeline.push(
            makeEvent(
              3,
              'normal-travel',
              9,
              'Normal travel',
              'Mains power fails while the lift is between Floor 1 and Floor 2. Normal travel pauses safely.',
              'failed',
              {
                carFloor: 1.5,
                doors: 'closed',
                power: 'cut',
                alarm: false,
                buzzer: false,
                trapped: false,
                passengers: 'travelling',
                tripHazard: false,
                statusLabel: 'Power cut mid-shaft',
              }
            ),
            makeEvent(
              4,
              'ard-rescue',
              13,
              'ARD rescue device',
              deadArdFixed
                ? 'With the new ARD rescue battery installed, the ARD moves the car slowly to Floor 1 (nearest landing) and unlocks the doors.'
                : 'The working ARD battery powers the rescue drive, moves the car slowly to Floor 1 (nearest landing), and unlocks the doors.',
              'acted',
              {
                carFloor: 1,
                doors: misLevelUnfixed ? 'open-step' : 'open',
                power: 'ard',
                alarm: false,
                buzzer: false,
                trapped: false,
                passengers: misLevelUnfixed ? 'stepping-carefully' : 'exiting',
                tripHazard: misLevelUnfixed,
                statusLabel: 'ARD rescued to F1',
              }
            ),
            makeEvent(
              5,
              'generator-backup',
              17,
              'Backup generator',
              'Not needed because the ARD has already brought the car to Floor 1.',
              'not-needed',
              {
                carFloor: 1,
                doors: misLevelUnfixed ? 'open-step' : 'open',
                power: 'ard',
                alarm: false,
                buzzer: false,
                trapped: false,
                passengers: misLevelUnfixed ? 'stepping-carefully' : 'exiting',
                tripHazard: misLevelUnfixed,
                statusLabel: 'Safe at Floor 1',
              }
            ),
            makeEvent(
              6,
              'levelling-check',
              20,
              'Levelling check',
              misLevelUnfixed
                ? 'The lift stopped slightly above Floor 1 landing level, leaving a visible step at the doorway (trip hazard).'
                : 'The lift aligned level with Floor 1 doorway so passengers can walk out safely.',
              misLevelUnfixed ? 'failed' : 'acted',
              {
                carFloor: 1,
                doors: misLevelUnfixed ? 'open-step' : 'open',
                power: 'ard',
                alarm: false,
                buzzer: false,
                trapped: false,
                passengers: misLevelUnfixed ? 'stepping-carefully' : 'exiting',
                tripHazard: misLevelUnfixed,
                statusLabel: misLevelUnfixed ? 'Trip hazard step' : 'Level at Floor 1',
              }
            ),
            makeEvent(
              7,
              'alarm-intercom',
              23,
              'Alarm / intercom',
              'Always available as a last resort, but not needed because the doors opened at Floor 1.',
              'not-needed',
              {
                carFloor: 1,
                doors: misLevelUnfixed ? 'open-step' : 'open',
                power: 'ard',
                alarm: false,
                buzzer: false,
                trapped: false,
                passengers: misLevelUnfixed ? 'stepping-carefully' : 'exiting',
                tripHazard: misLevelUnfixed,
                statusLabel: 'Safe exit at F1',
              }
            )
          );

          turningPoint = deadArdFixed
            ? 'ARD rescue device (new ARD battery) — it moved the lift to Floor 1 and opened the doors despite the power cut.'
            : 'ARD rescue device — its working battery moved the lift to Floor 1 and opened the doors during the power cut.';
          explanation =
            (deadArdFixed
              ? 'Replacing the dead ARD rescue battery prevented anyone from getting trapped. Although the mains power cut interrupted normal travel, the healthy ARD brought the lift to Floor 1 and opened the doors so passengers could exit.'
              : 'No one is trapped even though the mains power failed mid-trip. The automatic rescue device (ARD) had a working battery, moved the car to Floor 1, and opened the doors.') +
            (misLevelUnfixed
              ? ' However, mis-levelling left a step at the Floor 1 doorway, flagged as a trip hazard.'
              : '');
        }
      } else if (powerCutFixed) {
        // Generator backup restores power regardless of ARD state.
        outcome = 'not-trapped';
        journey = 'succeeded';
        tripHazard = misLevelUnfixed;
        headline = misLevelUnfixed
          ? 'Not trapped — generator restored travel (trip hazard step)'
          : 'Not trapped — backup generator restored normal travel';

        timeline.push(
          makeEvent(
            3,
            'normal-travel',
            9,
            'Normal travel',
            'Mains power fails between Floor 1 and Floor 2; the car pauses briefly waiting for supply.',
            'failed',
            {
              carFloor: 1.5,
              doors: 'closed',
              power: 'cut',
              alarm: false,
              buzzer: false,
              trapped: false,
              passengers: 'travelling',
              tripHazard: false,
              statusLabel: 'Power cut pause',
            }
          ),
          makeEvent(
            4,
            'ard-rescue',
            12,
            'ARD rescue device',
            deadArdUnfixed
              ? 'The ARD battery is dead and could not rescue the car, so backup generator power is what kept passengers safe.'
              : 'Not needed because backup generator power is restoring supply for normal travel.',
            'not-needed',
            {
              carFloor: 1.5,
              doors: 'closed',
              power: 'cut',
              alarm: false,
              buzzer: false,
              trapped: false,
              passengers: 'travelling',
              tripHazard: false,
              statusLabel: 'Awaiting backup',
            }
          ),
          makeEvent(
            5,
            'generator-backup',
            16,
            'Backup generator',
            'Backup generator supply kicks in after a short delay, restoring power so the lift resumes normal travel to Floor 3.',
            'acted',
            {
              carFloor: 3,
              doors: 'closed',
              power: 'generator',
              alarm: false,
              buzzer: false,
              trapped: false,
              passengers: 'travelling',
              tripHazard: false,
              statusLabel: 'Generator resumed',
            }
          ),
          makeEvent(
            6,
            'levelling-check',
            20,
            'Levelling check',
            misLevelUnfixed
              ? 'The lift arrived at Floor 3 but stopped above landing level, leaving a doorway step flagged as a trip hazard.'
              : 'The lift stopped level with Floor 3 and the doors opened smoothly.',
            misLevelUnfixed ? 'failed' : 'acted',
            {
              carFloor: 3,
              doors: misLevelUnfixed ? 'open-step' : 'open',
              power: 'generator',
              alarm: false,
              buzzer: false,
              trapped: false,
              passengers: misLevelUnfixed ? 'stepping-carefully' : 'exiting',
              tripHazard: misLevelUnfixed,
              statusLabel: misLevelUnfixed ? 'Trip hazard step' : 'Arrived level at F3',
            }
          ),
          makeEvent(
            7,
            'alarm-intercom',
            23,
            'Alarm / intercom',
            'Always available as a last resort, but not needed because the lift reached Floor 3 safely.',
            'not-needed',
            {
              carFloor: 3,
              doors: misLevelUnfixed ? 'open-step' : 'open',
              power: 'generator',
              alarm: false,
              buzzer: false,
              trapped: false,
              passengers: misLevelUnfixed ? 'stepping-carefully' : 'exiting',
              tripHazard: misLevelUnfixed,
              statusLabel: 'Safe exit at F3',
            }
          )
        );

        turningPoint =
          'Backup generator supply — it restored power after the cut so normal travel resumed, regardless of the ARD battery state.';
        explanation =
          'No one is trapped because the backup generator restored power after a short pause and the lift continued to Floor 3.' +
          (deadArdUnfixed
            ? ' Even though the ARD rescue battery was still dead, backup power bypassed the need for an ARD rescue on this trip.'
            : ' Normal travel succeeded without needing an emergency ARD rescue.') +
          (misLevelUnfixed
            ? ' At Floor 3, mis-levelling left a step at the doorway, flagged as a trip hazard.'
            : '');
      } else {
        // No power cut at all.
        outcome = 'not-trapped';
        journey = 'succeeded';
        tripHazard = misLevelUnfixed;
        headline = misLevelUnfixed
          ? 'Not trapped — arrived at Floor 3 (trip hazard step)'
          : 'Not trapped — normal arrival at Floor 3';

        timeline.push(
          makeEvent(
            3,
            'normal-travel',
            10,
            'Normal travel',
            'Mains power stays steady; the lift travels smoothly from Ground floor to Floor 3.',
            'acted',
            {
              carFloor: 3,
              doors: 'closed',
              power: 'mains',
              alarm: false,
              buzzer: false,
              trapped: false,
              passengers: 'travelling',
              tripHazard: false,
              statusLabel: 'Reaching Floor 3',
            }
          ),
          makeEvent(
            4,
            'ard-rescue',
            13,
            'ARD rescue device',
            deadArdUnfixed
              ? 'Not needed because mains power never failed. Note: the dead ARD battery remains a hidden risk if a power cut happens later.'
              : 'Not needed because mains power stayed on throughout the journey.',
            'not-needed',
            {
              carFloor: 3,
              doors: 'closed',
              power: 'mains',
              alarm: false,
              buzzer: false,
              trapped: false,
              passengers: 'travelling',
              tripHazard: false,
              statusLabel: 'Mains steady',
            }
          ),
          makeEvent(
            5,
            'generator-backup',
            16,
            'Backup generator',
            'Not needed because mains power stayed on throughout the journey.',
            'not-needed',
            {
              carFloor: 3,
              doors: 'closed',
              power: 'mains',
              alarm: false,
              buzzer: false,
              trapped: false,
              passengers: 'travelling',
              tripHazard: false,
              statusLabel: 'Mains steady',
            }
          ),
          makeEvent(
            6,
            'levelling-check',
            20,
            'Levelling check',
            misLevelUnfixed
              ? 'Lift stopped noticeably above Floor 3 landing level, creating a step at the doorway — flagged as a trip hazard.'
              : misLevelFixed
                ? 'Drive was recalibrated, so the lift stopped flush and level with Floor 3.'
                : 'Lift stopped level with Floor 3; doors open smoothly.',
            misLevelUnfixed ? 'failed' : 'acted',
            {
              carFloor: 3,
              doors: misLevelUnfixed ? 'open-step' : 'open',
              power: 'mains',
              alarm: false,
              buzzer: false,
              trapped: false,
              passengers: misLevelUnfixed ? 'stepping-carefully' : 'exiting',
              tripHazard: misLevelUnfixed,
              statusLabel: misLevelUnfixed ? 'Trip hazard step' : 'Level at Floor 3',
            }
          ),
          makeEvent(
            7,
            'alarm-intercom',
            23,
            'Alarm / intercom',
            'Always available as a last resort, but not needed because passengers exited at Floor 3.',
            'not-needed',
            {
              carFloor: 3,
              doors: misLevelUnfixed ? 'open-step' : 'open',
              power: 'mains',
              alarm: false,
              buzzer: false,
              trapped: false,
              passengers: misLevelUnfixed ? 'stepping-carefully' : 'exiting',
              tripHazard: misLevelUnfixed,
              statusLabel: misLevelUnfixed ? 'Watch your step' : 'Arrived safely',
            }
          )
        );

        if (misLevelUnfixed) {
          turningPoint =
            'Levelling check — the lift arrived and doors opened, but mis-levelling created a doorway trip hazard.';
          explanation =
            'No one is trapped and the lift reached Floor 3, so the journey finished. However, mis-levelling stopped the car above the floor slab, creating a step at the doorway that is flagged as a trip hazard until the drive is recalibrated.' +
            describeIrrelevantFix(fixObj, 'the mis-levelling fault');
        } else if (deadArdUnfixed) {
          turningPoint =
            'Steady mains power — the dead ARD rescue battery was never called upon on this trip, so the journey completed normally.';
          explanation =
            'No one is trapped and the lift completed a normal journey to Floor 3 because mains power stayed on. The dead ARD rescue battery stays silent on a normal day, yet would fail to rescue riders if a power cut occurred on a later trip.';
        } else if (dustyFixed || overloadFixed || misLevelFixed) {
          const fixedNames = [];
          if (dustyFixed) fixedNames.push('cleaning the door safety curtain');
          if (overloadFixed) fixedNames.push('offloading excess passengers');
          if (misLevelFixed) fixedNames.push('recalibrating the levelling drive');
          turningPoint = `Single fix applied (${fixObj.label}) — ${fixedNames.join(', ')} allowed the journey to finish safely.`;
          explanation = `No one is trapped and the lift arrived level at Floor 3. Applying "${fixObj.label}" removed the active barrier so every needed safeguard passed cleanly.`;
        } else {
          turningPoint =
            'No unfixed faults — every needed safeguard passed and the lift arrived level at Floor 3.';
          explanation =
            'With no active faults blocking the lift, the door curtain cleared, the load stayed within capacity, mains power held steady, and the car stopped level at Floor 3. Passengers exit normally with no trapping or trip hazard.';
        }
      }
    }

    return {
      faults: orderedFaults,
      fix: activeFix,
      fixLabel: fixObj ? fixObj.label : null,
      outcome,
      journey,
      headline,
      tripHazard,
      doorReopen,
      overloadBuzzer,
      timeline,
      turningPoint,
      explanation,
    };
  }

  return {
    FAULTS,
    FIXES,
    DEMO_SCENARIO,
    runScenario,
  };
});
